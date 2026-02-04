const { ApiError } = require('../utils/apiError');

// Central error handler - converts all errors to consistent JSON format
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const isApiError = err instanceof ApiError;
  const statusCode = isApiError ? err.statusCode : 500;
  const message = isApiError ? err.message : 'Internal server error';
  const isProduction = process.env.NODE_ENV === 'production';

  const errorPayload = {
    success: false,
    data: null,
    error: {
      message,
      details: isApiError ? err.details : null
    }
  };

  if (!isProduction) {
    errorPayload.error.stack = err.stack;
  }

  return res.status(statusCode).json(errorPayload);
}

module.exports = {
  errorHandler
};

