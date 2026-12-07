const { db } = require('../database/db');
const { AppError } = require('../middleware/errorHandler');
const {
  validateInternshipId,
  validateInternshipPayload
} = require('../middleware/validateInternship');

/**
 * Formats a database row into a clean API response object.
 * Parses stored JSON skills back into an array.
 */
function formatInternshipRow(row) {
  let parsedSkills = [];

  if (typeof row.skills === 'string') {
    try {
      const jsonSkills = JSON.parse(row.skills);
      if (Array.isArray(jsonSkills)) {
        parsedSkills = jsonSkills;
      } else {
        parsedSkills = [String(jsonSkills)];
      }
    } catch {
      parsedSkills = row.skills
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean);
    }
  }

  return {
    id: row.id,
    title: row.title,
    company: row.company,
    domain: row.domain,
    location: row.location,
    stipend: row.stipend,
    duration: row.duration,
    description: row.description,
    skills: parsedSkills,
    created_at: row.created_at
  };
}

/**
 * Escapes SQL LIKE wildcards (% and _) so user search terms are treated literally.
 */
function escapeLikeTerm(term) {
  return term.replace(/[\\%_]/g, '\\$&');
}

/**
 * GET /api/internships
 * Lists internships with pagination, optional search (title/company), and domain filtering.
 */
function getAllInternships(req, res, next) {
  try {
    const rawPage = req.query.page;
    const rawLimit = req.query.limit;

    let page = 1;
    let limit = 10;

    // Validate page query parameter
    if (rawPage !== undefined && rawPage !== '') {
      if (typeof rawPage !== 'string' || !/^\d+$/.test(rawPage) || Number(rawPage) < 1) {
        throw new AppError('Invalid page value. Page must be a positive integer', 400);
      }
      page = Number(rawPage);
    }

    // Validate limit query parameter
    if (rawLimit !== undefined && rawLimit !== '') {
      if (
        typeof rawLimit !== 'string' ||
        !/^\d+$/.test(rawLimit) ||
        Number(rawLimit) < 1 ||
        Number(rawLimit) > 100
      ) {
        throw new AppError('Invalid limit value. Limit must be an integer between 1 and 100', 400);
      }
      limit = Number(rawLimit);
    }

    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const domain = typeof req.query.domain === 'string' ? req.query.domain.trim() : '';
    const location = typeof req.query.location === 'string' ? req.query.location.trim() : '';

    // Build parameterized WHERE clauses safely
    const whereConditions = [];
    const queryParams = [];

    if (search.length > 0) {
      const likePattern = `%${escapeLikeTerm(search)}%`;
      whereConditions.push(
        "(LOWER(title) LIKE LOWER(?) ESCAPE '\\' OR LOWER(company) LIKE LOWER(?) ESCAPE '\\' OR LOWER(skills) LIKE LOWER(?) ESCAPE '\\')"
      );
      queryParams.push(likePattern, likePattern, likePattern);
    }

    if (domain.length > 0 && domain.toLowerCase() !== 'all') {
      whereConditions.push('LOWER(domain) = LOWER(?)');
      queryParams.push(domain);
    }

    if (location.length > 0 && location.toLowerCase() !== 'all') {
      whereConditions.push('LOWER(location) = LOWER(?)');
      queryParams.push(location);
    }

    const whereClause =
      whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    // Count total matching records for pagination metadata
    const countQuery = `SELECT COUNT(*) AS total FROM internships ${whereClause}`;
    const countResult = db.prepare(countQuery).get(...queryParams);
    const totalRecords = countResult ? countResult.total : 0;
    const totalPages = totalRecords === 0 ? 0 : Math.ceil(totalRecords / limit);

    const offset = (page - 1) * limit;

    // Fetch paginated records sorted by newest first
    const dataQuery = `
      SELECT id, title, company, domain, location, stipend, duration, description, skills, created_at
      FROM internships
      ${whereClause}
      ORDER BY id DESC
      LIMIT ? OFFSET ?
    `;

    const rows = db.prepare(dataQuery).all(...queryParams, limit, offset);
    const internships = rows.map(formatInternshipRow);

    return res.status(200).json({
      success: true,
      message: 'Internships retrieved successfully',
      data: internships,
      pagination: {
        currentPage: page,
        limit,
        totalRecords,
        totalPages
      }
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/internships/:id
 * Retrieves a single internship by ID.
 */
function getInternshipById(req, res, next) {
  try {
    const id = validateInternshipId(req.params.id);

    const row = db
      .prepare(
        `SELECT id, title, company, domain, location, stipend, duration, description, skills, created_at
         FROM internships
         WHERE id = ?`
      )
      .get(id);

    if (!row) {
      throw new AppError('Internship not found', 404);
    }

    return res.status(200).json({
      success: true,
      message: 'Internship retrieved successfully',
      data: formatInternshipRow(row)
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/internships
 * Validates and creates a new internship record.
 */
function createInternship(req, res, next) {
  try {
    const validatedData = validateInternshipPayload(req.body);

    const insertStmt = db.prepare(`
      INSERT INTO internships (title, company, domain, location, stipend, duration, description, skills)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const info = insertStmt.run(
      validatedData.title,
      validatedData.company,
      validatedData.domain,
      validatedData.location,
      validatedData.stipend,
      validatedData.duration,
      validatedData.description,
      JSON.stringify(validatedData.skills)
    );

    const createdRow = db
      .prepare(
        `SELECT id, title, company, domain, location, stipend, duration, description, skills, created_at
         FROM internships
         WHERE id = ?`
      )
      .get(info.lastInsertRowid);

    return res.status(201).json({
      success: true,
      message: 'Internship created successfully',
      data: formatInternshipRow(createdRow)
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/internships/:id
 * Updates an existing internship record after validating ID, existence, and payload.
 */
function updateInternship(req, res, next) {
  try {
    const id = validateInternshipId(req.params.id);

    const existingRow = db.prepare('SELECT id FROM internships WHERE id = ?').get(id);
    if (!existingRow) {
      throw new AppError('Internship not found', 404);
    }

    const validatedData = validateInternshipPayload(req.body);

    const updateStmt = db.prepare(`
      UPDATE internships
      SET title = ?,
          company = ?,
          domain = ?,
          location = ?,
          stipend = ?,
          duration = ?,
          description = ?,
          skills = ?
      WHERE id = ?
    `);

    updateStmt.run(
      validatedData.title,
      validatedData.company,
      validatedData.domain,
      validatedData.location,
      validatedData.stipend,
      validatedData.duration,
      validatedData.description,
      JSON.stringify(validatedData.skills),
      id
    );

    const updatedRow = db
      .prepare(
        `SELECT id, title, company, domain, location, stipend, duration, description, skills, created_at
         FROM internships
         WHERE id = ?`
      )
      .get(id);

    return res.status(200).json({
      success: true,
      message: 'Internship updated successfully',
      data: formatInternshipRow(updatedRow)
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/internships/:id
 * Deletes an internship record by ID.
 */
function deleteInternship(req, res, next) {
  try {
    const id = validateInternshipId(req.params.id);

    const existingRow = db
      .prepare(
        `SELECT id, title, company, domain, location, stipend, duration, description, skills, created_at
         FROM internships
         WHERE id = ?`
      )
      .get(id);

    if (!existingRow) {
      throw new AppError('Internship not found', 404);
    }

    db.prepare('DELETE FROM internships WHERE id = ?').run(id);

    return res.status(200).json({
      success: true,
      message: 'Internship deleted successfully',
      data: formatInternshipRow(existingRow)
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAllInternships,
  getInternshipById,
  createInternship,
  updateInternship,
  deleteInternship
};

