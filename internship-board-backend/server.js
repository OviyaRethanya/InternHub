const express = require('express');
const cors = require('cors');
const { db, initializeDatabase } = require('./database/db');
const internshipRoutes = require('./routes/internships');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize SQLite database schema on startup
initializeDatabase();

// Core middleware
app.use(cors());
app.use(express.json());

// Health-check endpoint
app.get('/api/health', (req, res, next) => {
  try {
    // Verify database connectivity with a lightweight query
    db.prepare('SELECT 1').get();

    return res.status(200).json({
      success: true,
      message: 'Internship Board API is healthy and running',
      data: {
        status: 'UP',
        database: 'connected',
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    return next(error);
  }
});

// Internship REST API routes
app.use('/api/internships', internshipRoutes);

// 404 handler for unknown routes
app.use(notFoundHandler);

// Centralized error handler
app.use(errorHandler);

// Start server only when executed directly (allows importing `app` in tests if needed)
if (require.main === module) {
  const server = app.listen(PORT, () => {
    console.log('==============================================');
    console.log(' Internship Board REST API Server');
    console.log(` Server running at: http://localhost:${PORT}`);
    console.log(` Health check:      http://localhost:${PORT}/api/health`);
    console.log(` Internships API:   http://localhost:${PORT}/api/internships`);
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

