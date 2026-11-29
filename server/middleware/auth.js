const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// Protected route: requires a valid access token in "Authorization: Bearer <token>".
exports.protect = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new ApiError(401, 'Not authenticated. Please log in.');

  let payload;
  try {
    payload = jwt.verify(token, env.accessSecret);
  } catch (err) {
    if (err.name === 'TokenExpiredError') throw new ApiError(401, 'Access token expired', 'TOKEN_EXPIRED');
    throw new ApiError(401, 'Invalid access token');
  }

  const user = await User.findById(payload.sub);
  if (!user) throw new ApiError(401, 'The account for this token no longer exists');
  req.user = user;
  next();
});

// RBAC: authorize('admin') allows only admins. Must run after protect.
exports.authorize =
  (...roles) =>
  (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ApiError(403, 'You do not have permission to perform this action'));
    }
    return next();
  };
