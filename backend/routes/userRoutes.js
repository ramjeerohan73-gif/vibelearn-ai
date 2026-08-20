import express from 'express';
import {
  getStudents,
  getStudentById,
  getTeachers,
  getCampuses,
  getClasses,
  getSections,
  getTeacherClasses
} from '../controllers/userController.js';
import {
  authenticate,
  authorize,
  authorizeAccessControl,
  authorizeTeacherAccess,
  authorizeStudentAccess
} from '../middleware/auth.js';

const router = express.Router();

/**
 * @route   GET /api/users/students
 * @desc    Get all students (filtered by access)
 * @access  Private (Teacher, Admin)
 */
router.get('/students', authenticate, authorize('teacher', 'admin'), authorizeAccessControl, getStudents);

/**
 * @route   GET /api/users/students/:student_id
 * @desc    Get student by ID
 * @access  Private
 */
router.get('/students/:student_id', authenticate, authorizeAccessControl, authorizeStudentAccess, getStudentById);

/**
 * @route   GET /api/users/teachers
 * @desc    Get all teachers
 * @access  Private (Admin)
 */
router.get('/teachers', authenticate, authorize('admin'), getTeachers);

/**
 * @route   GET /api/users/campuses
 * @desc    Get all campuses
 * @access  Private
 */
router.get('/campuses', authenticate, getCampuses);

/**
 * @route   GET /api/users/campuses/:campus_id/classes
 * @desc    Get classes by campus
 * @access  Private
 */
router.get('/campuses/:campus_id/classes', authenticate, getClasses);

/**
 * @route   GET /api/users/classes/:class_id/sections
 * @desc    Get sections by class
 * @access  Private
 */
router.get('/classes/:class_id/sections', authenticate, getSections);

/**
 * @route   GET /api/users/teacher/classes
 * @desc    Get teacher's assigned classes
 * @access  Private (Teacher)
 */
router.get('/teacher/classes', authenticate, authorize('teacher'), getTeacherClasses);

export default router;
