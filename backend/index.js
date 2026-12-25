const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const { pool, isConfigured } = require('./config/db');

const app = express();

const envOriginsRaw = process.env.CORS_ORIGINS || process.env.CORS_ORIGIN || '';
const envOrigins = envOriginsRaw
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const defaultDevOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:3001',
  'http://127.0.0.1:3001',
  'http://localhost:19006',
  'http://127.0.0.1:19006',
  'http://localhost:8081',
  'http://127.0.0.1:8081',
  'https://rently-frontend-theta.vercel.app',
];

const allowedOrigins = [...new Set([...envOrigins, ...defaultDevOrigins])];

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json());

const authRoutes = require('./routes/auth');
const propertyRoutes = require('./routes/properties');
const tenantRoutes = require('./routes/tenants');

app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/tenants', tenantRoutes);

app.get('/api/health', async (req, res) => {
  if (!isConfigured()) {
    return res.status(503).json({
      status: 'error',
      database: 'not_configured',
      message: 'DATABASE_URL environment variable is not set',
    });
  }
  try {
    await pool.query('SELECT 1');
    return res.json({ status: 'ok', database: 'neon-postgresql' });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      database: 'neon-postgresql',
      message: error.message,
    });
  }
});

// Central error handler
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Server error' });
});

const basePort = Number(process.env.PORT) || 3001;

const listenWithRetry = (port, remainingAttempts) => {
  const server = app.listen(port, () => console.log(`Rently backend listening on ${port} (Neon PostgreSQL Mode)`));
  server.on('error', (err) => {
    if (err && err.code === 'EADDRINUSE' && remainingAttempts > 0) {
      server.close(() => listenWithRetry(port + 1, remainingAttempts - 1));
      return;
    }
    throw err;
  });
};

if (require.main === module) {
  listenWithRetry(basePort, 10);
}

module.exports = app;
