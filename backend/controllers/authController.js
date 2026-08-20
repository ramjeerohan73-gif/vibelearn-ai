import { query, execute } from '../config/database.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { generateToken } from '../middleware/auth.js';
import { randomUUID } from 'crypto';

/**
 * Register a new user
 */
export async function register(req, res) {
  try {
    const { email, password, fullName, role, accountType, campus, class: classVal, section, firebaseUid } = req.body;

    // Check if user already exists
    const existingUser = await query(
      'SELECT id FROM users WHERE email = $1',
      [email.toLowerCase()]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        error: 'User with this email already exists.'
      });
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // For institution users, validate campus/class/section exist
    let campusId = null;
    let classId = null;
    let sectionId = null;

    if (accountType === 'institution') {
      // Get campus ID
      const campusResult = await query(
        'SELECT id FROM campuses WHERE name = $1 OR code = $1',
        [campus]
      );

      if (campusResult.rows.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Invalid campus.'
        });
      }
      campusId = campusResult.rows[0].id;

      // Get class ID
      const classResult = await query(
        'SELECT id FROM classes WHERE name = $1 AND campus_id = $2',
        [classVal, campusId]
      );

      if (classResult.rows.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Invalid class for this campus.'
        });
      }
      classId = classResult.rows[0].id;

      // Get section ID
      const sectionResult = await query(
        'SELECT id FROM sections WHERE name = $1 AND class_id = $2',
        [section, classId]
      );

      if (sectionResult.rows.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Invalid section for this class.'
        });
      }
      sectionId = sectionResult.rows[0].id;
    }

    // Insert user
    const userId = randomUUID();
    await execute(
      `INSERT INTO users (id, firebase_uid, full_name, email, password_hash, role, account_type, campus_id, class_id, section_id, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
      [userId, firebaseUid || null, fullName, email.toLowerCase(), passwordHash, role, accountType, campusId, classId, sectionId]
    );

    // Get the inserted user
    const userResult = await query(
      `SELECT id, firebase_uid, full_name, email, role, account_type, campus_id, class_id, section_id, status, created_at
       FROM users WHERE id = ?`,
      [userId]
    );

    const user = userResult.rows[0];

    // If student, create enrollment record
    if (role === 'student' && accountType === 'institution') {
      await execute(
        `INSERT INTO student_enrollments (id, student_id, campus_id, class_id, section_id, enrollment_date, is_active)
         VALUES (?, ?, ?, ?, ?, date('now'), 1)`,
        [randomUUID(), user.id, campusId, classId, sectionId]
      );
    }

    // If teacher, create assignment record
    if (role === 'teacher' && accountType === 'institution') {
      await execute(
        `INSERT INTO teacher_assignments (id, teacher_id, class_id, section_id, is_primary)
         VALUES (?, ?, ?, ?, 1)`,
        [randomUUID(), user.id, classId, sectionId]
      );
    }

    // Generate token
    const token = generateToken(user);

    // Log audit
    await execute(
      `INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id, metadata)
       VALUES (?, ?, 'USER_REGISTERED', 'user', ?, ?)`,
      [randomUUID(), user.id, user.id, JSON.stringify({ role, accountType, campus, class: classVal, section })]
    );

    res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      data: {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.full_name,
          role: user.role,
          accountType: user.account_type,
          campusId: user.campus_id,
          classId: user.class_id,
          sectionId: user.section_id,
        },
        token
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Registration failed. Please try again.'
    });
  }
}

/**
 * Login user
 */
export async function login(req, res) {
  try {
    const { email, password, role } = req.body;

    // Find user by email
    const userResult = await query(
      `SELECT id, firebase_uid, full_name, email, password_hash, role, account_type, 
              campus_id, class_id, section_id, status 
       FROM users 
       WHERE email = $1`,
      [email.toLowerCase()]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password.'
      });
    }

    const user = userResult.rows[0];

    // Check if user is active
    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        error: 'Account is inactive or suspended.'
      });
    }

    // Verify password
    const passwordMatch = await comparePassword(password, user.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password.'
      });
    }

    // If role is provided, verify it matches
    if (role && role !== user.role) {
      return res.status(403).json({
        success: false,
        error: 'Role does not match account type.'
      });
    }

    // Update last login
    await execute(
      'UPDATE users SET last_login = datetime("now") WHERE id = ?',
      [user.id]
    );

    // Generate token
    const token = generateToken(user);

    // Log audit
    await execute(
      `INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id, metadata)
       VALUES (?, ?, 'USER_LOGIN', 'user', ?, ?)`,
      [randomUUID(), user.id, user.id, JSON.stringify({ role: user.role, accountType: user.account_type })]
    );

    // Determine if second verification is needed
    const needsSecondVerification = user.account_type === 'institution';

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.full_name,
          role: user.role,
          accountType: user.account_type,
          campusId: user.campus_id,
          classId: user.class_id,
          sectionId: user.section_id,
        },
        token,
        needsSecondVerification
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Login failed. Please try again.'
    });
  }
}

/**
 * Verify institution user credentials (second step)
 */
export async function verifyInstitutionUser(req, res) {
  try {
    const { email, password, role, campus, class: classVal, section } = req.body;

    // Find user by email
    const userResult = await query(
      `SELECT u.id, u.firebase_uid, u.full_name, u.email, u.password_hash, u.role, u.account_type, 
              u.campus_id, u.class_id, u.section_id, u.status,
              c.name as campus_name, cl.name as class_name, s.name as section_name
       FROM users u
       LEFT JOIN campuses c ON u.campus_id = c.id
       LEFT JOIN classes cl ON u.class_id = cl.id
       LEFT JOIN sections s ON u.section_id = s.id
       WHERE u.email = $1`,
      [email.toLowerCase()]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password.'
      });
    }

    const user = userResult.rows[0];

    // Check if user is active
    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        error: 'Account is inactive or suspended.'
      });
    }

    // Verify password
    const passwordMatch = await comparePassword(password, user.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password.'
      });
    }

    // Verify role matches
    if (role !== user.role) {
      return res.status(403).json({
        success: false,
        error: 'Role does not match account type.'
      });
    }

    // Verify account type is institution
    if (user.account_type !== 'institution') {
      return res.status(400).json({
        success: false,
        error: 'This account is not an institution account. Please use standard login.'
      });
    }

    // Verify campus, class, section match
    const campusMatch = user.campus_name?.toLowerCase() === campus.toLowerCase();
    const classMatch = user.class_name?.toLowerCase() === classVal.toLowerCase();
    const sectionMatch = user.section_name?.toLowerCase() === section.toLowerCase();

    if (!campusMatch || !classMatch || !sectionMatch) {
      return res.status(403).json({
        success: false,
        error: 'Campus, class, or section does not match our records.'
      });
    }

    // Update last login
    await execute(
      'UPDATE users SET last_login = datetime("now") WHERE id = ?',
      [user.id]
    );

    // Generate token
    const token = generateToken(user);

    // Log audit
    await execute(
      `INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id, metadata)
       VALUES (?, ?, 'INSTITUTION_VERIFICATION', 'user', ?, ?)`,
      [randomUUID(), user.id, user.id, JSON.stringify({ campus, class: classVal, section })]
    );

    res.status(200).json({
      success: true,
      message: 'Institution verification successful.',
      data: {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.full_name,
          role: user.role,
          accountType: user.account_type,
          campusId: user.campus_id,
          classId: user.class_id,
          sectionId: user.section_id,
          campusName: user.campus_name,
          className: user.class_name,
          sectionName: user.section_name,
        },
        token
      }
    });
  } catch (error) {
    console.error('Institution verification error:', error);
    res.status(500).json({
      success: false,
      error: 'Verification failed. Please try again.'
    });
  }
}

/**
 * Get current user profile
 */
export async function getProfile(req, res) {
  try {
    const userResult = await query(
      `SELECT u.id, u.firebase_uid, u.full_name, u.email, u.role, u.account_type, 
              u.campus_id, u.class_id, u.section_id, u.status, u.last_login, u.created_at,
              c.name as campus_name, cl.name as class_name, s.name as section_name
       FROM users u
       LEFT JOIN campuses c ON u.campus_id = c.id
       LEFT JOIN classes cl ON u.class_id = cl.id
       LEFT JOIN sections s ON u.section_id = s.id
       WHERE u.id = $1`,
      [req.user.id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found.'
      });
    }

    const user = userResult.rows[0];

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.full_name,
          role: user.role,
          accountType: user.account_type,
          campusId: user.campus_id,
          classId: user.class_id,
          sectionId: user.section_id,
          campusName: user.campus_name,
          className: user.class_name,
          sectionName: user.section_name,
          status: user.status,
          lastLogin: user.last_login,
          createdAt: user.created_at,
        }
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch profile.'
    });
  }
}

/**
 * Logout user
 */
export async function logout(req, res) {
  try {
    // Log audit
    await execute(
      `INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id)
       VALUES (?, ?, 'USER_LOGOUT', 'user', ?)`,
      [randomUUID(), req.user.id, req.user.id]
    );

    res.status(200).json({
      success: true,
      message: 'Logout successful.'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      error: 'Logout failed.'
    });
  }
}
