/**
 * Sanitizes user-supplied text by trimming whitespace, removing ASCII control
 * characters, and stripping angle brackets to mitigate stored HTML/XSS payloads.
 */
function sanitizeText(value) {
  if (typeof value !== 'string') {
    return '';
  }

  return value
    .replace(/[\x00-\x1F\x7F]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

module.exports = {
  sanitizeText
};

