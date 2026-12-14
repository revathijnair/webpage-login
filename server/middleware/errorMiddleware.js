/**
 * Handle unmatched API routes with a 404 JSON response.
 */
function notFound(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

/**
 * Central Express error-handling middleware.
 * Normalizes Mongoose validation, duplicate key, and custom API errors.
 */
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);
  let message = err.message || 'An unexpected server error occurred.';
  let errors;

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    errors = {};
    for (const [field, detail] of Object.entries(err.errors)) {
      errors[field] = detail.message;
    }
    message = Object.values(errors)[0] || 'Validation failed.';
  }

  // MongoDB duplicate key error (e.g. unique email constraint)
  if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'email';
    message = `An account with this ${duplicateField} already exists.`;
    errors = { [duplicateField]: message };
  }

  // Invalid MongoDB ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid identifier format.';
  }

  const payload = { message };
  if (errors) {
    payload.errors = errors;
  }

  if (process.env.NODE_ENV === 'development' && statusCode >= 500) {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
}

module.exports = { notFound, errorHandler };
