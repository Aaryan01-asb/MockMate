const express = require('express');
const crypto = require('crypto');
const mongoose = require('mongoose');
const Session = require('../models/Session');
const { createSessionSchema } = require('../utils/validate');
const { buildReport } = require('../services/reportBuilder');
const { optionalAuth, requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/', optionalAuth, async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database is not connected.' });
    }

    const parsed = createSessionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid session payload',
      });
    }

    const { setup, turns, totalDurationSec } = parsed.data;
    const interviewer = setup.interviewer || parsed.data.interviewer || 'aria';
    const sanitizedSetup = {
      ...setup,
      interviewer,
      resumeText: setup.resumeText.slice(0, 12000),
    };

    const report = buildReport({
      setup: sanitizedSetup,
      turns,
      totalDurationSec,
    });

    const sessionId = crypto.randomUUID();
    const t0 = Date.now();
    await Session.create({
      userId: req.userId || null,
      sessionId,
      interviewer,
      setup: sanitizedSetup,
      turns,
      report,
    });
    console.log(`[sessions] db_ms=${Date.now() - t0}`);

    return res.status(201).json({ sessionId });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database is not connected.' });
    }

    const session = await Session.findOne(
      { sessionId: req.params.id },
      { _id: 0, __v: 0 }
    ).lean();

    if (!session) {
      return res.status(404).json({ error: 'Not found' });
    }

    if (session.userId && (!req.userId || String(session.userId) !== String(req.userId))) {
      return res.status(404).json({ error: 'Not found' });
    }

    const isOwner = Boolean(
      session.userId && req.userId && String(session.userId) === String(req.userId)
    );
    const isGuestSession = !session.userId;

    const { userId, ...publicSession } = session;
    return res.json({
      ...publicSession,
      isGuestSession,
      isOwner,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/claim', requireAuth, async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database is not connected.' });
    }

    const session = await Session.findOne({ sessionId: req.params.id });
    if (!session) {
      return res.status(404).json({ error: 'Not found' });
    }

    if (session.userId && String(session.userId) !== String(req.userId)) {
      return res.status(404).json({ error: 'Not found' });
    }

    if (!session.userId) {
      session.userId = req.userId;
      await session.save();
    }

    return res.json({ ok: true, claimed: true });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database is not connected.' });
    }

    const deleted = await Session.findOneAndDelete({
      sessionId: req.params.id,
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
