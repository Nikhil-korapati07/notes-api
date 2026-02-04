// Helper to send consistent success responses
function sendSuccess(res, statusCode, data, message = null) {
  const payload = {
    success: true,
    data,
    error: null
  };

  if (message) {
    payload.message = message;
  }

  return res.status(statusCode).json(payload);
}

module.exports = {
  sendSuccess
};

