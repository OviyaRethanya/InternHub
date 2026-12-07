const express = require('express');
const {
  createApplication,
  getAllApplications
} = require('../controllers/applicationController');
const { applicationLimiter } = require('../middleware/security');

const router = express.Router();

// GET /api/applications - List submitted applications (paginated)
router.get('/', getAllApplications);

// POST /api/applications - Submit a new internship application (stricter rate limit)
router.post('/', applicationLimiter, createApplication);

module.exports = router;

