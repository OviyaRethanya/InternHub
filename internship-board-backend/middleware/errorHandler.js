/**
 * Custom error class for operational API errors with an HTTP status code.
 */
class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
  }
}

/**
 * Middleware to handle requests to unknown API routes (404 Not Found).
 */
function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

/**
 * Centralized Express error-handling middleware.
 * Ensures internal database details or stack traces are never leaked to clients.
 */
function errorHandler(err, req, res, next) {
  // Handle malformed JSON in request body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON format in request body'
    });
  }

  // Handle oversized request bodies
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      message: 'Request payload is too large'
    });
  }

  // Handle known operational application errors
  if (err instanceof AppError || err.isOperational) {
    const response = {
      success: false,
      message: err.message
    };

    if (Array.isArray(err.errors) && err.errors.length > 0) {
      response.errors = err.errors;
    }

    return res.status(err.statusCode || 400).json(response);
  }

  // Handle SQLite constraint or database errors safely
  if (err && typeof err.code === 'string' && err.code.startsWith('SQLITE_')) {
    console.error(
      `[${new Date().toISOString()}] Database error on ${req.method} ${req.originalUrl}: ${err.code}`
    );

    if (err.code === 'SQLITE_CONSTRAINT_CHECK' || err.code === 'SQLITE_CONSTRAINT_NOTNULL') {
      return res.status(400).json({
        success: false,
        message: 'Invalid internship data violates database constraints'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'A database error occurred while processing your request'
    });
  }

  // Log unexpected internal errors on the server only (never expose stack trace to client)
  console.error(
    `[${new Date().toISOString()}] Unhandled server error on ${req.method} ${req.originalUrl}:`,
    err.message
  );

  return res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
}

module.exports = {
  AppError,
  notFoundHandler,
  errorHandler
};

