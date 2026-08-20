/**
 * Validation middleware for authentication and authorization
 */

/**
 * Validate email format
 */
export function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate password strength
 */
export function validatePassword(password) {
  if (!password || password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters long.' };
  }
  return { valid: true };
}

/**
 * Validate role
 */
export function validateRole(role) {
  const validRoles = ['student', 'teacher', 'admin'];
  return validRoles.includes(role);
}

/**
 * Validate account type
 */
export function validateAccountType(accountType) {
  const validTypes = ['premium', 'institution'];
  return validTypes.includes(accountType);
}

/**
 * Validate campus, class, section
 */
export function validateCampusClassSection(campus, classVal, section) {
  const errors = [];

  if (!campus || campus.trim().length === 0) {
    errors.push('Campus is required.');
  }

  if (!classVal || classVal.trim().length === 0) {
    errors.push('Class is required.');
  }

  if (!section || section.trim().length === 0) {
    errors.push('Section is required.');
  }

  return errors;
}

/**
 * Middleware to validate login input
 */
export function validateLoginInput(req, res, next) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      error: 'Email and password are required.'
    });
  }

  if (!validateEmail(email)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid email format.'
    });
  }

  const passwordValidation = validatePassword(password);
  if (!passwordValidation.valid) {
    return res.status(400).json({
      success: false,
      error: passwordValidation.message
    });
  }

  next();
}

/**
 * Middleware to validate registration input
 */
export function validateRegistrationInput(req, res, next) {
  const { email, password, fullName, role, accountType } = req.body;

  if (!email || !password || !fullName || !role || !accountType) {
    return res.status(400).json({
      success: false,
      error: 'All fields are required: email, password, fullName, role, accountType.'
    });
  }

  if (!validateEmail(email)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid email format.'
    });
  }

  const passwordValidation = validatePassword(password);
  if (!passwordValidation.valid) {
    return res.status(400).json({
      success: false,
      error: passwordValidation.message
    });
  }

  if (!validateRole(role)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid role. Must be student, teacher, or admin.'
    });
  }

  if (!validateAccountType(accountType)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid account type. Must be premium or institution.'
    });
  }

  // For institution users, campus, class, and section are required
  if (accountType === 'institution') {
    const { campus, class: classVal, section } = req.body;
    const errors = validateCampusClassSection(campus, classVal, section);
    
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        error: errors.join(' ')
      });
    }
  }

  next();
}

/**
 * Middleware to validate institution verification input
 */
export function validateInstitutionVerification(req, res, next) {
  const { email, password, role, campus, class: classVal, section } = req.body;

  if (!email || !password || !role || !campus || !classVal || !section) {
    return res.status(400).json({
      success: false,
      error: 'All fields are required: email, password, role, campus, class, section.'
    });
  }

  if (!validateEmail(email)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid email format.'
    });
  }

  if (!validateRole(role)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid role. Must be student or teacher.'
    });
  }

  const errors = validateCampusClassSection(campus, classVal, section);
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: errors.join(' ')
    });
  }

  next();
}

/**
 * Middleware to sanitize input
 */
export function sanitizeInput(req, res, next) {
  const sanitize = (obj) => {
    if (typeof obj !== 'object' || obj === null) return obj;
    
    if (Array.isArray(obj)) {
      return obj.map(sanitize);
    }
    
    const sanitized = {};
    for (const key in obj) {
      if (typeof obj[key] === 'string') {
        sanitized[key] = obj[key].trim();
      } else {
        sanitized[key] = sanitize(obj[key]);
      }
    }
    return sanitized;
  };

  req.body = sanitize(req.body);
  req.query = sanitize(req.query);
  req.params = sanitize(req.params);

  next();
}
