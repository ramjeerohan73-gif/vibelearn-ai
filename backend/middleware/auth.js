import jwt from 'jsonwebtoken';
import { query } from '../config/database.js';
import { generateCSRFToken } from './csrf.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

/**
 * Generate JWT token
 */
export function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      accountType: user.account_type,
      campusId: user.campus_id,
      classId: user.class_id,
      sectionId: user.section_id,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

/**
 * Verify JWT token
 */
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

/**
 * Authentication middleware
 * Verifies JWT token and attaches user to request
 */
export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        success: false, 
        error: 'Access denied. No token provided.' 
      });
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid or expired token.' 
      });
    }

    // Fetch fresh user data from database
    const userResult = await query(
      `SELECT id, firebase_uid, full_name, email, role, account_type, 
              campus_id, class_id, section_id, status 
       FROM users 
       WHERE id = $1 AND status = 'active'`,
      [decoded.id]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ 
        success: false, 
        error: 'User not found or inactive.' 
      });
    }

    req.user = userResult.rows[0];
    req.token = token;
    res.setHeader('X-CSRF-Token', generateCSRFToken(req.user.id));
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Authentication failed.' 
    });
  }
}

/**
 * Role-based authorization middleware
 * Checks if user has required role
 */
export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        error: 'Authentication required.' 
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        error: 'Insufficient permissions.' 
      });
    }

    next();
  };
}

/**
 * Account type authorization middleware
 * Checks if user has required account type
 */
export function authorizeAccountType(...allowedTypes) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        error: 'Authentication required.' 
      });
    }

    if (!allowedTypes.includes(req.user.account_type)) {
      return res.status(403).json({ 
        success: false, 
        error: 'Invalid account type for this action.' 
      });
    }

    next();
  };
}

/**
 * Campus/Class/Section access control middleware
 * Ensures users can only access data from their assigned campus/class/section
 */
export async function authorizeAccessControl(req, res, next) {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        error: 'Authentication required.' 
      });
    }

    // Admin users have full access
    if (req.user.role === 'admin') {
      return next();
    }

    // Premium users skip campus/class/section checks
    if (req.user.account_type === 'premium') {
      return next();
    }

    // For institution users, validate access based on role
    if (req.user.account_type === 'institution') {
      const { campus_id, class_id, section_id } = req.query;
      const { campusId, classId, sectionId } = req.params;
      const bodyCampus = req.body.campus_id;
      const bodyClass = req.body.class_id;
      const bodySection = req.body.section_id;

      // Get the requested campus/class/section from various sources
      const requestedCampus = campus_id || campusId || bodyCampus;
      const requestedClass = class_id || classId || bodyClass;
      const requestedSection = section_id || sectionId || bodySection;

      // If no specific campus/class/section is requested, allow access
      if (!requestedCampus && !requestedClass && !requestedSection) {
        return next();
      }

      // Validate that user has access to requested resources
      if (requestedCampus && requestedCampus !== req.user.campus_id) {
        return res.status(403).json({ 
          success: false, 
          error: 'Access denied. You do not have access to this campus.' 
        });
      }

      if (requestedClass && requestedClass !== req.user.class_id) {
        return res.status(403).json({ 
          success: false, 
          error: 'Access denied. You do not have access to this class.' 
        });
      }

      if (requestedSection && requestedSection !== req.user.section_id) {
        return res.status(403).json({ 
          success: false, 
          error: 'Access denied. You do not have access to this section.' 
        });
      }
    }

    next();
  } catch (error) {
    console.error('Access control error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Access control check failed.' 
    });
  }
}

/**
 * Teacher-specific access control
 * Teachers can only access students in their assigned classes/sections
 */
export async function authorizeTeacherAccess(req, res, next) {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        error: 'Authentication required.' 
      });
    }

    // Admin and premium users bypass this check
    if (req.user.role === 'admin' || req.user.account_type === 'premium') {
      return next();
    }

    if (req.user.role !== 'teacher') {
      return res.status(403).json({ 
        success: false, 
        error: 'Only teachers can access this resource.' 
      });
    }

    const { student_id } = req.params;
    const { studentId } = req.query;

    if (student_id || studentId) {
      // Check if student is in teacher's assigned class/section
      const studentId = student_id || studentId;
      
      const result = await query(
        `SELECT se.student_id, se.class_id, se.section_id
         FROM student_enrollments se
         WHERE se.student_id = $1 AND se.is_active = true`,
        [studentId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ 
          success: false, 
          error: 'Student not found or not enrolled.' 
        });
      }

      const studentEnrollment = result.rows[0];

      // Check if teacher is assigned to this class/section
      const teacherAssignment = await query(
        `SELECT * FROM teacher_assignments
         WHERE teacher_id = $1 
         AND class_id = $2
         AND (section_id IS NULL OR section_id = $3)`,
        [req.user.id, studentEnrollment.class_id, studentEnrollment.section_id]
      );

      if (teacherAssignment.rows.length === 0) {
        return res.status(403).json({ 
          success: false, 
          error: 'Access denied. This student is not in your assigned class.' 
        });
      }
    }

    next();
  } catch (error) {
    console.error('Teacher access control error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Teacher access control check failed.' 
    });
  }
}

/**
 * Student-specific access control
 * Students can only access their own data
 */
export async function authorizeStudentAccess(req, res, next) {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        error: 'Authentication required.' 
      });
    }

    // Admin and teachers bypass this check
    if (req.user.role === 'admin' || req.user.role === 'teacher') {
      return next();
    }

    if (req.user.role !== 'student') {
      return res.status(403).json({ 
        success: false, 
        error: 'Only students can access this resource.' 
      });
    }

    const { student_id } = req.params;
    const { studentId } = req.query;

    if (student_id || studentId) {
      const requestedStudentId = student_id || studentId;
      
      if (requestedStudentId !== req.user.id) {
        return res.status(403).json({ 
          success: false, 
          error: 'Access denied. Students can only access their own data.' 
        });
      }
    }

    next();
  } catch (error) {
    console.error('Student access control error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Student access control check failed.' 
    });
  }
}
