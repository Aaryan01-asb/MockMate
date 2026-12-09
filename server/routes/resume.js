const express = require('express');
const multer = require('multer');
const mongoose = require('mongoose');
const pdfParse = require('pdf-parse/lib/pdf-parse.js');
const { generateJson, extractPdfTextWithGemini } = require('../services/gemini');
const { buildAtsPrompt } = require('../prompts/atsPrompt');
const { buildImprovePrompt } = require('../prompts/improvePrompt');
const { parseAtsResponse, parseImproveResponse } = require('../utils/safeJson');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const { optionalAuth, requireAuth } = require('../middleware/auth');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    const isPdf =
      file.mimetype === 'application/pdf' ||
      (file.originalname && file.originalname.toLowerCase().endsWith('.pdf'));
    if (!isPdf) {
      const err = new Error('Only PDF files are allowed.');
      err.status = 400;
      return cb(err);
    }
    cb(null, true);
  },
});

async function extractResumeTextFromPdf(buffer) {
  let cleanedText = '';
  try {
    const parsed = await pdfParse(buffer);
    cleanedText = (parsed.text || '').replace(/\s+/g, ' ').trim();
  } catch {
    cleanedText = '';
  }

  if (cleanedText.length >= 30) {
    return cleanedText.slice(0, 12000);
  }

  // Fallback to Gemini multimodal PDF extraction for malformed/scanned PDFs
  try {
    const geminiText = await extractPdfTextWithGemini(buffer);
    if (geminiText && geminiText.length >= 30) {
      return geminiText.slice(0, 12000);
    }
  } catch {
    // Fall through to user-friendly 422 error
  }

  const err = new Error(
    'Could not read this PDF. Try re-saving it or pasting your resume text instead.'
  );
  err.status = 422;
  throw err;
}

router.post('/', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded.' });
    }

    const truncated = await extractResumeTextFromPdf(req.file.buffer);
    return res.json({
      text: truncated,
      chars: truncated.length,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/ats-analyze', optionalAuth, upload.single('file'), async (req, res, next) => {
  try {
    let resumeText = '';

    if (req.file) {
      resumeText = await extractResumeTextFromPdf(req.file.buffer);
    } else {
      resumeText = String(req.body?.resumeText || '').replace(/\s+/g, ' ').trim().slice(0, 12000);
      if (!resumeText) {
        return res.status(400).json({
          error: 'Please upload a PDF file or paste your resume text.',
        });
      }
    }

    const targetRole = String(req.body?.targetRole || '').trim().slice(0, 120);
    const { systemInstruction, userPrompt } = buildAtsPrompt({ resumeText, targetRole });

    const raw = await generateJson({
      systemInstruction,
      userPrompt,
      temperature: 0.4,
      timeoutMs: 90000,
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
    });

    const result = parseAtsResponse(raw);
    if (!result) {
      return res.status(502).json({
        error: 'Could not parse ATS analysis from AI. Please try again.',
      });
    }

    const responsePayload = {
      ...result,
      extractedChars: resumeText.length,
      resumeText,
    };

    if (req.userId && mongoose.connection.readyState === 1) {
      const saved = await ResumeAnalysis.create({
        userId: req.userId,
        targetRole,
        atsScore: result.atsScore,
        verdict: result.verdict,
        summary: result.summary,
        strengths: result.strengths,
        improvements: result.improvements,
        missingKeywords: result.missingKeywords,
        questions: result.questions,
        improvementReport: null,
      });
      responsePayload.analysisId = saved._id.toString();
    }

    return res.json(responsePayload);
  } catch (err) {
    next(err);
  }
});

router.post('/improve', optionalAuth, upload.single('file'), async (req, res, next) => {
  try {
    let resumeText = '';

    if (req.file) {
      resumeText = await extractResumeTextFromPdf(req.file.buffer);
    } else {
      resumeText = String(req.body?.resumeText || '').replace(/\s+/g, ' ').trim().slice(0, 12000);
      if (!resumeText) {
        return res.status(400).json({
          error: 'Please upload a PDF file or paste your resume text.',
        });
      }
    }

    const targetRole = String(req.body?.targetRole || '').trim().slice(0, 120);
    const missingKeywords = Array.isArray(req.body?.missingKeywords) ? req.body.missingKeywords : [];
    const improvements = Array.isArray(req.body?.improvements) ? req.body.improvements : [];
    const analysisId = req.body?.analysisId ? String(req.body.analysisId).trim() : null;

    const { systemInstruction, userPrompt } = buildImprovePrompt({
      resumeText,
      targetRole,
      missingKeywords,
      improvements,
    });

    const raw = await generateJson({
      systemInstruction,
      userPrompt,
      temperature: 0.4,
      timeoutMs: 60000,
    });

    const improveResult = parseImproveResponse(raw);
    if (!improveResult) {
      return res.status(502).json({
        error: 'Could not generate resume improvements. Please try again.',
      });
    }

    if (
      req.userId &&
      analysisId &&
      mongoose.isValidObjectId(analysisId) &&
      mongoose.connection.readyState === 1
    ) {
      await ResumeAnalysis.findOneAndUpdate(
        { _id: analysisId, userId: req.userId },
        { $set: { improvementReport: improveResult } }
      );
    }

    return res.json(improveResult);
  } catch (err) {
    next(err);
  }
});

router.get('/ats/:id', requireAuth, async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database is not connected.' });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: 'Not found' });
    }

    const doc = await ResumeAnalysis.findById(req.params.id).lean();
    if (!doc || !doc.userId || String(doc.userId) !== String(req.userId)) {
      return res.status(404).json({ error: 'Not found' });
    }

    return res.json({
      id: doc._id.toString(),
      targetRole: doc.targetRole || '',
      atsScore: doc.atsScore,
      verdict: doc.verdict || '',
      summary: doc.summary || '',
      strengths: doc.strengths || [],
      improvements: doc.improvements || [],
      missingKeywords: doc.missingKeywords || [],
      questions: doc.questions || [],
      improvementReport: doc.improvementReport || null,
      createdAt: doc.createdAt,
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/ats/:id', requireAuth, async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database is not connected.' });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ error: 'Not found' });
    }

    const deleted = await ResumeAnalysis.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!deleted) {
      return res.status(404).json({ error: 'Not found' });
    }

    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
