const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const env = require('./config/env');
const prisma = require('./config/prisma');
const routes = require('./routes');
const { apiLimiter } = require('./middlewares/rateLimit.middleware');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');
const { sendSuccess, sendError } = require('./utils/response');

const app = express();

// Trust reverse proxy (Nginx / Vercel Gateway) untuk IP rate limiting yang akurat
app.set('trust proxy', 1);

// Security headers
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// CORS
app.use(
  cors({
    origin: env.corsOrigins.includes('*') ? '*' : env.corsOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// Rate limiter global untuk API
app.use('/api', apiLimiter);

// Body parser
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Static files (foto paket & bukti pembayaran)
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Health check
app.get('/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return sendSuccess(res, 200, 'Service healthy', {
      status: 'UP',
      database: 'Connected',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return sendError(res, 503, 'Koneksi database gagal', {
      status: 'DOWN',
      database: 'Disconnected',
      timestamp: new Date().toISOString()
    });
  }
});

// Routes utama
app.use('/api', routes);

// 404 & global error handler
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
