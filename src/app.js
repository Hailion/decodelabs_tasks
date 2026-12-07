const express = require('express');
const usersRouter = require('./routes/users');
const rateLimiter = require('./middleware/rateLimiter');
const requestLogger = require('./middleware/requestLogger');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { ApiError } = require('./errors');

function createApp({ rateLimit = {}, logging = true } = {}) {
  const app = express();
  app.disable('x-powered-by');

  if (logging) app.use(requestLogger);
  app.use('/api', rateLimiter(rateLimit));
  app.use(express.json({ limit: '10kb' }));

  // Reject non-JSON bodies on write methods with a clear 415.
  app.use((req, res, next) => {
    const hasBody = ['POST', 'PUT', 'PATCH'].includes(req.method);
    if (hasBody && !req.is('application/json')) {
      return next(new ApiError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Content-Type must be application/json'));
    }
    next();
  });

  app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', uptime: process.uptime() });
  });
  app.use('/api/users', usersRouter);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = createApp;
