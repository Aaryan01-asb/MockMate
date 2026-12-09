const express = require('express');
const mongoose = require('mongoose');
const Session = require('../models/Session');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database is not connected.' });
    }

    const [sessionDocs, atsDocs] = await Promise.all([
      Session.find({ userId: req.userId })
        .sort({ createdAt: -1 })
        .limit(50)
        .select('sessionId createdAt setup.category report.overall report.confidenceScore')
        .lean(),
      ResumeAnalysis.find({ userId: req.userId })
        .sort({ createdAt: -1 })
        .limit(50)
        .select('targetRole atsScore verdict createdAt improvementReport')
        .lean(),
    ]);

    const interviews = sessionDocs.map((s) => ({
      sessionId: s.sessionId,
      createdAt: s.createdAt,
      setup: { category: s.setup?.category || '' },
      report: {
        overall: s.report?.overall ?? 0,
        confidenceScore: s.report?.confidenceScore ?? 0,
      },
    }));

    const atsReports = atsDocs.map((a) => ({
      id: a._id.toString(),
      targetRole: a.targetRole || '',
      atsScore: a.atsScore,
      verdict: a.verdict || '',
      createdAt: a.createdAt,
      hasImprovementReport: Boolean(a.improvementReport),
    }));

    return res.json({ interviews, atsReports });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
