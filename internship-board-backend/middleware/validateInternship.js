const { AppError } = require('./errorHandler');
const { sanitizeText } = require('./sanitize');

/**
 * Validates that a route `:id` parameter is a positive integer.
 */
function validateInternshipId(idParam) {
  if (typeof idParam !== 'string' || !/^\d+$/.test(idParam)) {
    throw new AppError('Invalid internship ID. ID must be a positive integer', 400);
  }

  const parsedId = Number(idParam);
  if (!Number.isSafeInteger(parsedId) || parsedId <= 0) {
    throw new AppError('Invalid internship ID. ID must be a positive integer', 400);
  }

  return parsedId;
}

/**
 * Validates, sanitizes, and normalizes the `skills` field.
 * Accepts either a non-empty array of strings or a comma-separated string.
 */
function parseAndValidateSkills(skills) {
  if (Array.isArray(skills)) {
    const cleaned = skills
      .filter((item) => typeof item === 'string')
      .map((item) => sanitizeText(item))
      .filter((item) => item.length > 0);

    if (cleaned.length === 0 || cleaned.length !== skills.length) {
      return { valid: false, value: null };
    }

    return { valid: true, value: cleaned };
  }

  if (typeof skills === 'string') {
    const cleaned = skills
      .split(',')
      .map((item) => sanitizeText(item))
      .filter((item) => item.length > 0);

    if (cleaned.length === 0) {
      return { valid: false, value: null };
    }

    return { valid: true, value: cleaned };
  }

  return { valid: false, value: null };
}

/**
 * Validates, sanitizes, and normalizes internship payload data for POST and PUT requests.
 * Returns normalized fields or throws a 400 AppError with clear messages.
 */
function validateInternshipPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError('Request body must be a valid JSON object', 400);
  }

  const errors = [];

  const requiredTextFields = [
    { key: 'title', label: 'Title' },
    { key: 'company', label: 'Company' },
    { key: 'domain', label: 'Domain' },
    { key: 'location', label: 'Location' },
    { key: 'duration', label: 'Duration' },
    { key: 'description', label: 'Description' }
  ];

  const normalized = {};

  for (const field of requiredTextFields) {
    const rawValue = body[field.key];
    const sanitized = typeof rawValue === 'string' ? sanitizeText(rawValue) : '';
    if (sanitized.length === 0) {
      errors.push(`${field.label} is required and cannot be empty`);
    } else {
      normalized[field.key] = sanitized;
    }
  }

  // Validate stipend: must be a valid non-negative number
  const rawStipend = body.stipend;
  let parsedStipend = NaN;

  if (typeof rawStipend === 'number') {
    parsedStipend = rawStipend;
  } else if (typeof rawStipend === 'string' && rawStipend.trim().length > 0) {
    parsedStipend = Number(rawStipend);
  }

  if (!Number.isFinite(parsedStipend) || parsedStipend < 0) {
    errors.push('Stipend must be a valid non-negative number');
  } else {
    normalized.stipend = parsedStipend;
  }

  // Validate skills: must be a non-empty array of strings or comma-separated string
  const skillsResult = parseAndValidateSkills(body.skills);
  if (!skillsResult.valid) {
    errors.push('Skills must be a non-empty array of strings or comma-separated list');
  } else {
    normalized.skills = skillsResult.value;
  }

  if (errors.length > 0) {
    throw new AppError(errors[0], 400, errors);
  }

  return normalized;
}

module.exports = {
  validateInternshipId,
  parseAndValidateSkills,
  validateInternshipPayload
};
