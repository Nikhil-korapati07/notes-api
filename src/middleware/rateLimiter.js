const { ApiError } = require('../utils/apiError');

// Simple in-memory rate limiter (IP-based)
const rateState = new Map();

function createRateLimiter({ maxRequests, windowMs }) {
  return function rateLimiter(req, res, next) {
    const now = Date.now();
    const clientKey = req.ip || 'unknown';

    const entry = rateState.get(clientKey) || { timestamps: [] };

    // Remove old timestamps outside the window
    const cutoff = now - windowMs;
    const recentTimestamps = entry.timestamps.filter((ts) => ts > cutoff);

    if (recentTimestamps.length >= maxRequests) {
      return next(
        new ApiError(
          429,
          'Rate limit exceeded: You can create at most 5 notes per minute.'
        )
      );
    }

    recentTimestamps.push(now);
    rateState.set(clientKey, { timestamps: recentTimestamps });

    return next();
  };
}

// Rate limiter for note creation: 5 per minute
const createNoteRateLimiter = createRateLimiter({
  maxRequests: 5,
  windowMs: 60 * 1000
});

module.exports = {
  createRateLimiter,
  createNoteRateLimiter
};

