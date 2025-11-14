const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'change-this-secret';

// If no MONGO_URI, fall back to file DB
const useFileDB = !process.env.MONGO_URI;
let TokenModel = null;
let { readDB } = {};
if (!useFileDB) {
  TokenModel = require('../models/Token');
} else {
  ({ readDB } = require('../db'));
}

async function requireAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ error: 'Missing token' });
  const token = auth.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    if (!useFileDB) {
      const found = await TokenModel.findOne({ token });
      if (!found) return res.status(401).json({ error: 'Token revoked or not found' });
    } else {
      const db = readDB();
      if (!db.activeTokens.includes(token)) return res.status(401).json({ error: 'Token revoked' });
    }
    req.user = { id: payload.sub, user_type: payload.user_type };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

module.exports = { requireAuth };
