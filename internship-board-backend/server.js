const path = require('path');
const express = require('express');
const { db, initializeDatabase } = require('./database/db');
const internshipRoutes = require('./routes/internships');
const applicationRoutes = require('./routes/applications');
const requestLogger = require('./middleware/requestLogger');
const {
  helmetMiddleware,
  corsMiddleware,
  apiLimiter
} = require('./middleware/security');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';
const frontendRoot = path.resolve(__dirname, '..');

// Support reverse proxies (Render, Railway, Nginx) so rate limiting sees real client IPs
if (process.env.TRUST_PROXY === 'true' || NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// Initialize SQLite database schema on startup
initializeDatabase();

// Security, logging & core middleware
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(express.json({ limit: '50kb' }));
app.use(requestLogger);

// Apply rate limiting to all /api endpoints
app.use('/api', apiLimiter);

// Enhanced health-check endpoint with uptime and database readiness metrics
app.get('/api/health', (req, res) => {
  try {
    const internshipCount = db.prepare('SELECT COUNT(*) AS total FROM internships').get().total;
    const applicationCount = db.prepare('SELECT COUNT(*) AS total FROM applications').get().total;

    return res.status(200).json({
      success: true,
      message: 'Internship Board API is healthy and running',
      data: {
        status: 'UP',
        environment: NODE_ENV,
        uptimeSeconds: Math.round(process.uptime()),
        database: {
          status: 'connected',
          internshipsCount: internshipCount,
          applicationsCount: applicationCount
        },
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Health check failed:`, error.message);
    return res.status(503).json({
      success: false,
      message: 'Internship Board API is degraded: database unavailable',
      data: {
        status: 'DOWN',
        environment: NODE_ENV,
        uptimeSeconds: Math.round(process.uptime()),
        database: {
          status: 'disconnected'
        },
        timestamp: new Date().toISOString()
      }
    });
  }
});

// Internship and Application REST API routes
app.use('/api/internships', internshipRoutes);
app.use('/api/applications', applicationRoutes);

// Explicitly serve only the frontend UI entry files for single-service deployment
// (never expose backend source files, .env, or SQLite database files)
app.get(['/', '/int.html', '/index.html'], (req, res) => {
  res.sendFile(path.join(frontendRoot, 'int.html'));
});

app.get('/style.css', (req, res) => {
  res.sendFile(path.join(frontendRoot, 'style.css'));
});

app.get('/script.js', (req, res) => {
  res.sendFile(path.join(frontendRoot, 'script.js'));
});

// 404 handler for unknown routes
app.use(notFoundHandler);

// Centralized error handler
app.use(errorHandler);

// Start server only when executed directly (allows importing `app` in tests)
if (require.main === module) {
  const server = app.listen(PORT, () => {
    console.log('==============================================');
    console.log(' Internship Board REST API Server');
    console.log(` Environment:        ${NODE_ENV}`);
    console.log(` Server running at:  http://localhost:${PORT}`);
    console.log(` Frontend UI:        http://localhost:${PORT}/`);
    console.log(` Health check:       http://localhost:${PORT}/api/health`);
    console.log(` Internships API:    http://localhost:${PORT}/api/internships`);
    console.log(` Applications API:   http://localhost:${PORT}/api/applications`);
    console.log(' Security enabled:   Helmet, CORS, Rate Limiting');
    console.log('==============================================');
  });

  // Gracefully close the SQLite connection on shutdown
  const shutdown = () => {
    console.log('\nShutting down server...');
    server.close(() => {
      db.close();
      console.log('Database connection closed. Goodbye!');
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

module.exports = app;
