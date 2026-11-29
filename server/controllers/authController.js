const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { signAccessToken, signRefreshToken, hashToken } = require('../utils/tokens');

// Creates an access + refresh token pair and stores a hash of the refresh token (keeps the 5 newest).
const issueTokens = async (user) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  await User.updateOne(
    { _id: user._id },
    { $push: { refreshTokens: { $each: [hashToken(refreshToken)], $slice: -5 } } }
  );
  return { accessToken, refreshToken };
};

// POST /api/auth/register  (role is always "listener"; admins are created by the seed script)
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role, adminCode } = req.body;
  const normalised = String(email || '').toLowerCase().trim();
  if (normalised && (await User.exists({ email: normalised }))) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  // Anyone can pick "listener". "admin" also needs the secret code from .env.
  let finalRole = 'listener';
  if (role === 'admin') {
    if (!env.adminSignupCode || adminCode !== env.adminSignupCode) {
      throw new ApiError(403, 'Invalid admin access code');
    }
    finalRole = 'admin';
  }

  const user = await User.create({ name, email, password, role: finalRole });
  const tokens = await issueTokens(user);
  res.status(201).json({ user, ...tokens });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password) throw new ApiError(400, 'Email and password are required');

  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(String(password)))) {
    throw new ApiError(401, 'Invalid email or password');
  }
    if (role && user.role !== role) {
    throw new ApiError(
      403,
      `This is a ${user.role} account. Switch the selector to ${user.role === 'admin' ? 'Admin' : 'Listener'} to log in.`
    );
  }
  const tokens = await issueTokens(user);
  res.json({ user, ...tokens });
});

// POST /api/auth/refresh  - rotates the refresh token; a reused (already rotated) token revokes all sessions.
exports.refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw new ApiError(400, 'Refresh token is required');

  let payload;
  try {
    payload = jwt.verify(String(refreshToken), env.refreshSecret);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const hash = hashToken(refreshToken);
  const user = await User.findOneAndUpdate({ _id: payload.sub, refreshTokens: hash }, { $pull: { refreshTokens: hash } });
  if (!user) {
    await User.updateOne({ _id: payload.sub }, { $set: { refreshTokens: [] } });
    throw new ApiError(401, 'Refresh token was already used. Please log in again.');
  }

  const tokens = await issueTokens(user);
  res.json({ user, ...tokens });
});

// POST /api/auth/logout
exports.logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (refreshToken) {
    const hash = hashToken(refreshToken);
    await User.updateOne({ refreshTokens: hash }, { $pull: { refreshTokens: hash } });
  }
  res.json({ message: 'Logged out' });
});

// GET /api/auth/me
exports.me = (req, res) => res.json({ user: req.user });
