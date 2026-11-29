const env = require('../config/env');
const ApiError = require('../utils/ApiError');

exports.notFound = (req, _res, next) => next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));

// Centralised error handler: every thrown or forwarded error ends up here with a proper status code.
// eslint-disable-next-line no-unused-vars
exports.errorHandler = (err, _req, res, _next) => {
  let status = err.status || 500;
  let message = err.message || 'Server error';
  let errors;

  if (err.name === 'ValidationError') {
    status = 400;
    message = 'Validation failed';
    errors = Object.fromEntries(Object.entries(err.errors).map(([field, e]) => [field, e.message]));
  } else if (err.name === 'CastError') {
    status = 400;
    message = `Invalid value for "${err.path}"`;
  } else if (err.code === 11000) {
    status = 409;
    const fields = Object.keys(err.keyPattern || {});
    if (fields.includes('email')) message = 'An account with this email already exists';
    else if (fields.includes('owner') && fields.includes('name')) message = 'You already have a playlist with that name';
    else message = `Duplicate value for: ${fields.join(', ') || 'unique field'}`;
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    status = 401;
    message = 'Invalid or expired token';
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Malformed JSON in request body';
  }

  if (status >= 500) {
    console.error(err);
    if (env.isProd) message = 'Internal server error';
  }

  res.status(status).json({
    success: false,
    message,
    ...(err.isOperational && err.code ? { code: err.code } : {}),
    ...(errors ? { errors } : {}),
    ...(!env.isProd && status >= 500 ? { stack: err.stack } : {}),
  });
};
