const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

/**
 * Security HTTP headers using Helmet.
 * Cross-Origin-Resource-Policy is set to cross-origin so local frontend
 * pages on another port can read API responses cleanly.
 */
const helmetMiddleware = helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
});

/**
 * Allowed local development and configured origins for CORS.
 */
const defaultAllowedOrigins = [
  'http://localhost:5500',
  'http://127.0.0.1:5500',
  'http://localhost:5501',
  'http://127.0.0.1:5501',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:8080',
  'http://127.0.0.1:8080',
  'http://localhost:5000',
  'http://127.0.0.1:5000'
];

const envOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = new Set([...defaultAllowedOrigins, ...envOrigins]);

/**
 * Properly configured CORS middleware:
 * - Allows listed local dev/configured origins
 * - Allows requests without Origin header (Postman, curl, server-to-server)
 *   and `null` origin (when opening int.html directly via file://)
 * - Blocks unrecognized browser origins
 */
const corsMiddleware = cors({
  origin(origin, callback) {
    if (!origin || origin === 'null' || allowedOrigins.has(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 200
});

/**
 * General API rate limiter for all /api/* endpoints.
 */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: Number(process.env.API_RATE_LIMIT_MAX) || 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again after 15 minutes.'
  }
});

/**
 * Stricter rate limiter specifically for POST /api/applications to prevent spam.
 */
const applicationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: Number(process.env.APP_RATE_LIMIT_MAX) || 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many application submissions. Please wait before submitting again.'
  }
});

module.exports = {
  helmetMiddleware,
  corsMiddleware,
  apiLimiter,
  applicationLimiter,
  allowedOrigins
};

