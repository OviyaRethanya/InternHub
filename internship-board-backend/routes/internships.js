const express = require('express');
const {
  getAllInternships,
  getInternshipById,
  createInternship,
  updateInternship,
  deleteInternship
} = require('../controllers/internshipController');

const router = express.Router();

// GET /api/internships - List all internships (supports pagination, search, domain filter)
router.get('/', getAllInternships);

// GET /api/internships/:id - Get a single internship by ID
router.get('/:id', getInternshipById);

// POST /api/internships - Create a new internship
router.post('/', createInternship);

// PUT /api/internships/:id - Update an existing internship
router.put('/:id', updateInternship);

// DELETE /api/internships/:id - Delete an internship by ID
router.delete('/:id', deleteInternship);

module.exports = router;

