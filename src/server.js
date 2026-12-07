const createApp = require('./app');

const PORT = Number(process.env.PORT) || 3000;
const app = createApp({
  rateLimit: {
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60000,
    max: Number(process.env.RATE_LIMIT_MAX) || 100
  }
});

const server = app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));

// Graceful shutdown (resilience)
for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => server.close(() => process.exit(0)));
}
