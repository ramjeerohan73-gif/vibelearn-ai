/**
 * Validate email format
 */
export function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate UUID format
 */
export function isValidUUID(uuid) {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

/**
 * Validate note mode
 */
export function isValidNoteMode(mode) {
  const validModes = ['summary', 'exam', 'revision', 'detailed', 'crash'];
  return validModes.includes(mode);
}

/**
 * Validate page count
 */
export function isValidPageCount(pageCount) {
  const validPageCounts = [2, 5, 10, 15, 20];
  return validPageCounts.includes(pageCount);
}

/**
 * Validate confidence score
 */
export function isValidConfidenceScore(score) {
  return typeof score === 'number' && score >= 0 && score <= 100;
}

/**
 * Validate quality score
 */
export function isValidQualityScore(score) {
  return typeof score === 'number' && score >= 0 && score <= 100;
}

/**
 * Sanitize user input
 */
export function sanitizeInput(input) {
  if (typeof input !== 'string') return input;
  return input.trim().replace(/[<>]/g, '');
}

/**
 * Validate processing status
 */
export function isValidProcessingStatus(status) {
  const validStatuses = ['pending', 'validating', 'extracting', 'analyzing', 'generating', 'completed', 'failed', 'rejected'];
  return validStatuses.includes(status);
}
