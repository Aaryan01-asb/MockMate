const jwt = require('jsonwebtoken');
const User = require('../models/User');

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

async function resolveUserFromToken(token) {
  if (!token) return null;
  const secret = process.env.JWT_SECRET;
  if (!secret) return null;

  try {
    const decoded = jwt.verify(token, secret);
    if (!decoded || !decoded.sub) return null;

    const user = await User.findById(decoded.sub).select('_id email name').lean();
    if (!user) return null;

    return {
      id: user._id.toString(),
      email: user.email,
      name: user.name || '',
    };
  } catch {
    return null;
  }
}

async function optionalAuth(req, res, next) {
  try {
    const token = extractBearerToken(req);
    const user = await resolveUserFromToken(token);
    if (user) {
      req.userId = user.id;
      req.user = user;
    } else {
      req.userId = null;
      req.user = null;
    }
    next();
  } catch {
    req.userId = null;
    req.user = null;
    next();
  }
}

async function requireAuth(req, res, next) {
  try {
    const token = extractBearerToken(req);
    const user = await resolveUserFromToken(token);
    if (!user) {
      return res.status(401).json({ error: 'Please log in' });
    }
    req.userId = user.id;
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Please log in' });
  }
}

module.exports = {
  optionalAuth,
  requireAuth,
};
