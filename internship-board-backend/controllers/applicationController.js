const { db } = require('../database/db');
const { AppError } = require('../middleware/errorHandler');
const { validateApplicationPayload } = require('../middleware/validateApplication');

/**
 * Formats an application row returned from SQLite for clean JSON responses.
 */
function formatApplicationRow(row) {
  let parsedSkills = [];

  if (typeof row.skills === 'string') {
    try {
      const jsonSkills = JSON.parse(row.skills);
      parsedSkills = Array.isArray(jsonSkills) ? jsonSkills : [String(jsonSkills)];
    } catch {
      parsedSkills = row.skills
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean);
    }
  }

  return {
    id: row.id,
    internship_id: row.internship_id,
    internship_title: row.internship_title,
    company: row.company,
    applicant_name: row.applicant_name,
    email: row.email,
    phone: row.phone,
    education: row.education,
    skills: parsedSkills,
    created_at: row.created_at
  };
}

/**
 * POST /api/applications
 * Validates and stores a new internship application in SQLite.
 */
function createApplication(req, res, next) {
  try {
    const validatedData = validateApplicationPayload(req.body);

    // Verify that the referenced internship exists using a parameterized query
    const internship = db
      .prepare('SELECT id, title, company FROM internships WHERE id = ?')
      .get(validatedData.internship_id);

    if (!internship) {
      throw new AppError('Selected internship does not exist', 404);
    }

    const insertStmt = db.prepare(`
      INSERT INTO applications (internship_id, applicant_name, email, phone, education, skills)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const info = insertStmt.run(
      validatedData.internship_id,
      validatedData.applicant_name,
      validatedData.email,
      validatedData.phone,
      validatedData.education,
      JSON.stringify(validatedData.skills)
    );

    const createdRow = db
      .prepare(
        `SELECT a.id, a.internship_id, i.title AS internship_title, i.company,
                a.applicant_name, a.email, a.phone, a.education, a.skills, a.created_at
         FROM applications a
         JOIN internships i ON a.internship_id = i.id
         WHERE a.id = ?`
      )
      .get(info.lastInsertRowid);

    console.log(
      `[${new Date().toISOString()}] Application recorded: id=${createdRow.id}, internship_id=${createdRow.internship_id}`
    );

    return res.status(201).json({
      success: true,
      message: `Application submitted successfully for ${internship.title} at ${internship.company}`,
      data: formatApplicationRow(createdRow)
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/applications
 * Retrieves submitted applications with pagination and optional internship_id filter.
 */
function getAllApplications(req, res, next) {
  try {
    const rawPage = req.query.page;
    const rawLimit = req.query.limit;
    const rawInternshipId = req.query.internship_id;

    let page = 1;
    let limit = 10;

    if (rawPage !== undefined && rawPage !== '') {
      if (typeof rawPage !== 'string' || !/^\d+$/.test(rawPage) || Number(rawPage) < 1) {
        throw new AppError('Invalid page value. Page must be a positive integer', 400);
      }
      page = Number(rawPage);
    }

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

    const whereConditions = [];
    const queryParams = [];

    if (rawInternshipId !== undefined && rawInternshipId !== '') {
      if (typeof rawInternshipId !== 'string' || !/^\d+$/.test(rawInternshipId) || Number(rawInternshipId) < 1) {
        throw new AppError('Invalid internship_id filter. Must be a positive integer', 400);
      }
      whereConditions.push('a.internship_id = ?');
      queryParams.push(Number(rawInternshipId));
    }

    const whereClause =
      whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const countRow = db
      .prepare(`SELECT COUNT(*) AS total FROM applications a ${whereClause}`)
      .get(...queryParams);
    const totalRecords = countRow ? countRow.total : 0;
    const totalPages = totalRecords === 0 ? 0 : Math.ceil(totalRecords / limit);
    const offset = (page - 1) * limit;

    const rows = db
      .prepare(
        `SELECT a.id, a.internship_id, i.title AS internship_title, i.company,
                a.applicant_name, a.email, a.phone, a.education, a.skills, a.created_at
         FROM applications a
         JOIN internships i ON a.internship_id = i.id
         ${whereClause}
         ORDER BY a.id DESC
         LIMIT ? OFFSET ?`
      )
      .all(...queryParams, limit, offset);

    return res.status(200).json({
      success: true,
      message: 'Applications retrieved successfully',
      data: rows.map(formatApplicationRow),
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

module.exports = {
  createApplication,
  getAllApplications
};

