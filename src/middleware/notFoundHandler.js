// 404 handler for routes that don't exist
function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    data: null,
    error: {
      message: 'Route not found',
      details: {
        method: req.method,
        path: req.originalUrl
      }
    }
  });
}

module.exports = {
  notFoundHandler
};

