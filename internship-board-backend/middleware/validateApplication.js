const { AppError } = require('./errorHandler');
const { sanitizeText } = require('./sanitize');
const { parseAndValidateSkills } = require('./validateInternship');

/**
 * Validates and sanitizes internship application submissions.
 * Throws a 400 AppError with descriptive messages on invalid input.
 */
function validateApplicationPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError('Request body must be a valid JSON object', 400);
  }

  const errors = [];
  const normalized = {};

  // 1. Validate internship_id (positive integer)
  const rawInternshipId = body.internship_id;
  let parsedInternshipId = NaN;

  if (typeof rawInternshipId === 'number') {
    parsedInternshipId = rawInternshipId;
  } else if (typeof rawInternshipId === 'string' && /^\d+$/.test(rawInternshipId.trim())) {
    parsedInternshipId = Number(rawInternshipId.trim());
  }

  if (!Number.isSafeInteger(parsedInternshipId) || parsedInternshipId <= 0) {
    errors.push('Please select a valid internship');
  } else {
    normalized.internship_id = parsedInternshipId;
  }

  // 2. Validate applicant_name
  const applicantName = sanitizeText(body.applicant_name);
  if (applicantName.length < 2 || applicantName.length > 100) {
    errors.push('Full name must be between 2 and 100 characters');
  } else {
    normalized.applicant_name = applicantName;
  }

  // 3. Validate email
  const email = sanitizeText(body.email).toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(email) || email.length > 150) {
    errors.push('Please provide a valid email address');
  } else {
    normalized.email = email;
  }

  // 4. Validate phone number (10 to 15 digits, allows spaces, dashes, +, parentheses)
  const phone = sanitizeText(body.phone);
  const phonePattern = /^[+\d][\d\s\-()]{7,19}$/;
  const digitCount = phone.replace(/\D/g, '').length;
  if (!phonePattern.test(phone) || digitCount < 10 || digitCount > 15) {
    errors.push('Please provide a valid phone number (10 to 15 digits)');
  } else {
    normalized.phone = phone;
  }

  // 5. Validate education
  const education = sanitizeText(body.education);
  if (education.length < 2 || education.length > 150) {
    errors.push('Education details must be between 2 and 150 characters');
  } else {
    normalized.education = education;
  }

  // 6. Validate skills
  const skillsResult = parseAndValidateSkills(body.skills);
  if (!skillsResult.valid) {
    errors.push('Please enter at least one valid skill');
  } else {
    normalized.skills = skillsResult.value;
  }

  if (errors.length > 0) {
    throw new AppError(errors[0], 400, errors);
  }

  return normalized;
}

module.exports = {
  validateApplicationPayload
};

