const { ApiError } = require('../errors');

// Simple fixed-window limiter, per client IP. Returns 429 + Retry-After when exceeded.
// (In production you would back this with Redis and use a battle-tested package.)
function rateLimiter({ windowMs = 60000, max = 100 } = {}) {
  const hits = new Map();

  const sweep = setInterval(() => {
    const now = Date.now();
    for (const [key, v] of hits) if (v.resetAt <= now) hits.delete(key);
  }, windowMs);
  sweep.unref();

  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip;
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;

    res.set('X-RateLimit-Limit', String(max));
    res.set('X-RateLimit-Remaining', String(Math.max(0, max - entry.count)));

    if (entry.count > max) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      res.set('Retry-After', String(retryAfter));
      return next(new ApiError(429, 'RATE_LIMITED', `Too many requests. Retry in ${retryAfter}s`));
    }
    next();
  };
}

module.exports = rateLimiter;
