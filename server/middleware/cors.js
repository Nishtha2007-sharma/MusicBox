const env = require('../config/env');

// Minimal CORS so the frontend (a different origin when deployed) can call the API.
module.exports = (req, res, next) => {
  const origin = req.headers.origin;
  if (origin && env.clientUrls.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  return next();
};
