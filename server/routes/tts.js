const express = require('express');
const { z } = require('zod');
const { generateSpeech } = require('../services/gemini');

const router = express.Router();

const ttsSchema = z.object({
  text: z.string().trim().min(1, 'text is required').max(1000, 'text is too long'),
  interviewer: z.enum(['aria', 'rohan', 'aryan']).optional().default('aria'),
});

router.post('/', async (req, res) => {
  try {
    const parsed = ttsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid TTS request',
      });
    }

    const { text, interviewer } = parsed.data;
    if (interviewer === 'aryan' && !process.env.ARYAN_VOICE_ID) {
      return res.status(400).json({ error: 'Aryan voice is coming soon.' });
    }

    const t0 = Date.now();
    const result = await generateSpeech({ text, interviewer });
    console.log(`[tts] tts_ms=${Date.now() - t0}`);
    return res.json(result);
  } catch (err) {
    return res.status(502).json({
      error: err.message || 'TTS generation failed',
    });
  }
});

module.exports = router;
