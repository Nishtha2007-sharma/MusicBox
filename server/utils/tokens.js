const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const env = require('../config/env');

const signAccessToken = (user) =>
  jwt.sign({ sub: user._id.toString(), role: user.role }, env.accessSecret, { expiresIn: env.accessExpires });

// jti makes every refresh token unique, even if two are issued in the same second.
const signRefreshToken = (user) =>
  jwt.sign({ sub: user._id.toString(), jti: crypto.randomUUID() }, env.refreshSecret, {
    expiresIn: env.refreshExpires,
  });

// Only a SHA-256 hash of each refresh token is stored in the database.
const hashToken = (token) => crypto.createHash('sha256').update(String(token)).digest('hex');

module.exports = { signAccessToken, signRefreshToken, hashToken };
