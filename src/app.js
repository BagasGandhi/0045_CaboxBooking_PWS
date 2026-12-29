const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./docs/swagger');
const env = require('./config/env');
const prisma = require('./config/prisma');
const routes = require('./routes');
const { apiLimiter } = require('./middlewares/rateLimit.middleware');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');
const { sendSuccess, sendError } = require('./utils/response');

const app = express();

// Trust reverse proxy (Nginx / Vercel Gateway) untuk IP rate limiting yang akurat
app.set('trust proxy', 1);

// Security headers (izinkan inline style/script dari CDN untuk Swagger UI)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false
  })
);

// CORS
app.use(
  cors({
    origin: env.corsOrigins.includes('*') ? '*' : env.corsOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// Dokumentasi Swagger UI (CDN asset agar tampil rapi di Vercel Serverless)
const swaggerOptions = {
  customCssUrl: 'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui.min.css',
  customJs: [
    'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-bundle.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-standalone-preset.min.js'
  ],
  customSiteTitle: 'Cabox Booking API Docs (Swagger)'
};
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerOptions));
app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));

// Info root API agar mudah dicek saat deploy ke Vercel
app.get('/', (req, res) => {
  return sendSuccess(res, 200, 'Cabox Booking RESTful API (PWS)', {
    version: '1.0.0',
    docs: '/api-docs',
    health: '/health'
  });
});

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
