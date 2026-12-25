const AppError = require('../utils/appError');
const env = require('../config/env');

function notFoundHandler(req, res, next) {
  next(new AppError(`Route not found: ${req.originalUrl}`, 404));
}

function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details || undefined;

  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'record';
    message = `Duplicate value for ${field}`;
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format';
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Invalid or expired token';
  } else if (err.type === 'entity.too.large') {
    statusCode = 400;
    message = 'Request payload is too large';
  }

  if (statusCode === 500 && env.nodeEnv !== 'test') {
    console.error(err);
  }

  if (statusCode === 500 && env.nodeEnv === 'production') {
    message = 'Internal server error';
  }

  const errorPayload = { message };
  if (details) {
    errorPayload.details = details;
  }

  res.status(statusCode).json({
    success: false,
    error: errorPayload,
  });
}

module.exports = { notFoundHandler, errorHandler };
