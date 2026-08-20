import { query } from '../config/database.js';

/**
 * Get all students (filtered by teacher's access)
 */
export async function getStudents(req, res) {
  try {
    const { campus_id, class_id, section_id } = req.query;

    let queryText = `
      SELECT u.id, u.full_name, u.email, u.role, u.account_type, u.status,
             u.campus_id, u.class_id, u.section_id,
             c.name as campus_name, cl.name as class_name, s.name as section_name,
             u.created_at, u.last_login
      FROM users u
      LEFT JOIN campuses c ON u.campus_id = c.id
      LEFT JOIN classes cl ON u.class_id = cl.id
      LEFT JOIN sections s ON u.section_id = s.id
      WHERE u.role = 'student' AND u.status = 'active'
    `;

    const params = [];
    let paramIndex = 1;

    // Apply access control based on user role
    if (req.user.role === 'teacher' && req.user.account_type === 'institution') {
      // Teachers can only see students in their assigned classes/sections
      queryText += `
        AND u.class_id IN (
          SELECT class_id FROM teacher_assignments WHERE teacher_id = $${paramIndex}
        )
      `;
      params.push(req.user.id);
      paramIndex++;

      // If section is specified, filter by it
      if (req.user.section_id) {
        queryText += ` AND u.section_id = $${paramIndex}`;
        params.push(req.user.section_id);
        paramIndex++;
      }
    } else if (req.user.role === 'student') {
      // Students can only see themselves
      queryText += ` AND u.id = $${paramIndex}`;
      params.push(req.user.id);
      paramIndex++;
    }

    // Apply additional filters if provided
    if (campus_id) {
      queryText += ` AND u.campus_id = $${paramIndex}`;
      params.push(campus_id);
      paramIndex++;
    }

    if (class_id) {
      queryText += ` AND u.class_id = $${paramIndex}`;
      params.push(class_id);
      paramIndex++;
    }

    if (section_id) {
      queryText += ` AND u.section_id = $${paramIndex}`;
      params.push(section_id);
      paramIndex++;
    }

    queryText += ' ORDER BY u.full_name ASC';

    const result = await query(queryText, params);

    res.status(200).json({
      success: true,
      data: {
        students: result.rows,
        count: result.rows.length
      }
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch students.'
    });
  }
}

/**
 * Get student by ID (with access control)
 */
export async function getStudentById(req, res) {
  try {
    const { student_id } = req.params;

    // Students can only access their own data
    if (req.user.role === 'student' && student_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Students can only access their own data.'
      });
    }

    // Teachers can only access students in their assigned classes
    if (req.user.role === 'teacher') {
      const assignmentCheck = await query(
        `SELECT 1 FROM teacher_assignments 
         WHERE teacher_id = $1 
         AND class_id = (SELECT class_id FROM users WHERE id = $2)
         AND (section_id IS NULL OR section_id = (SELECT section_id FROM users WHERE id = $2))`,
        [req.user.id, student_id]
      );

      if (assignmentCheck.rows.length === 0) {
        return res.status(403).json({
          success: false,
          error: 'Access denied. This student is not in your assigned class.'
        });
      }
    }

    const result = await query(
      `SELECT u.id, u.full_name, u.email, u.role, u.account_type, u.status,
              u.campus_id, u.class_id, u.section_id,
              c.name as campus_name, cl.name as class_name, s.name as section_name,
              u.created_at, u.last_login
       FROM users u
       LEFT JOIN campuses c ON u.campus_id = c.id
       LEFT JOIN classes cl ON u.class_id = cl.id
       LEFT JOIN sections s ON u.section_id = s.id
       WHERE u.id = $1 AND u.role = 'student'`,
      [student_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Student not found.'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        student: result.rows[0]
      }
    });
  } catch (error) {
    console.error('Get student by ID error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch student.'
    });
  }
}

/**
 * Get all teachers (filtered by access)
 */
export async function getTeachers(req, res) {
  try {
    const { campus_id, class_id } = req.query;

    let queryText = `
      SELECT u.id, u.full_name, u.email, u.role, u.account_type, u.status,
             u.campus_id, u.class_id, u.section_id,
             c.name as campus_name, cl.name as class_name, s.name as section_name,
             u.created_at, u.last_login
      FROM users u
      LEFT JOIN campuses c ON u.campus_id = c.id
      LEFT JOIN classes cl ON u.class_id = cl.id
      LEFT JOIN sections s ON u.section_id = s.id
      WHERE u.role = 'teacher' AND u.status = 'active'
    `;

    const params = [];
    let paramIndex = 1;

    // Students cannot access teacher data
    if (req.user.role === 'student') {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Students cannot access teacher data.'
      });
    }

    // Apply additional filters if provided
    if (campus_id) {
      queryText += ` AND u.campus_id = $${paramIndex}`;
      params.push(campus_id);
      paramIndex++;
    }

    if (class_id) {
      queryText += ` AND u.class_id = $${paramIndex}`;
      params.push(class_id);
      paramIndex++;
    }

    queryText += ' ORDER BY u.full_name ASC';

    const result = await query(queryText, params);

    res.status(200).json({
      success: true,
      data: {
        teachers: result.rows,
        count: result.rows.length
      }
    });
  } catch (error) {
    console.error('Get teachers error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch teachers.'
    });
  }
}

/**
 * Get campuses
 */
export async function getCampuses(req, res) {
  try {
    const result = await query(
      'SELECT id, name, code, city, country, is_active FROM campuses WHERE is_active = true ORDER BY name ASC'
    );

    res.status(200).json({
      success: true,
      data: {
        campuses: result.rows
      }
    });
  } catch (error) {
    console.error('Get campuses error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch campuses.'
    });
  }
}

/**
 * Get classes by campus
 */
export async function getClasses(req, res) {
  try {
    const { campus_id } = req.params;

    const result = await query(
      `SELECT id, campus_id, name, grade_level, code, is_active 
       FROM classes 
       WHERE campus_id = $1 AND is_active = true 
       ORDER BY grade_level ASC, name ASC`,
      [campus_id]
    );

    res.status(200).json({
      success: true,
      data: {
        classes: result.rows
      }
    });
  } catch (error) {
    console.error('Get classes error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch classes.'
    });
  }
}

/**
 * Get sections by class
 */
export async function getSections(req, res) {
  try {
    const { class_id } = req.params;

    const result = await query(
      `SELECT id, class_id, name, capacity, is_active 
       FROM sections 
       WHERE class_id = $1 AND is_active = true 
       ORDER BY name ASC`,
      [class_id]
    );

    res.status(200).json({
      success: true,
      data: {
        sections: result.rows
      }
    });
  } catch (error) {
    console.error('Get sections error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch sections.'
    });
  }
}

/**
 * Get teacher's assigned classes
 */
export async function getTeacherClasses(req, res) {
  try {
    const result = await query(
      `SELECT ta.id as assignment_id, ta.class_id, ta.section_id, ta.is_primary,
              c.name as class_name, c.grade_level, c.code,
              s.name as section_name,
              camp.name as campus_name, camp.id as campus_id
       FROM teacher_assignments ta
       JOIN classes c ON ta.class_id = c.id
       LEFT JOIN sections s ON ta.section_id = s.id
       JOIN campuses camp ON c.campus_id = camp.id
       WHERE ta.teacher_id = $1
       ORDER BY camp.name, c.grade_level, c.name, s.name`,
      [req.user.id]
    );

    res.status(200).json({
      success: true,
      data: {
        classes: result.rows
      }
    });
  } catch (error) {
    console.error('Get teacher classes error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch teacher classes.'
    });
  }
}
