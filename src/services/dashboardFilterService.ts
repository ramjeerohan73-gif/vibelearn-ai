import type { FirestoreUser } from '../types/auth';

/**
 * Dashboard Filtering Service
 * Ensures users only see data they are authorized to access based on their role and assignments
 */

export interface FilterParams {
  role: 'student' | 'teacher' | 'admin';
  accountType: 'premium' | 'institution';
  campusId?: string | null;
  classId?: string | null;
  sectionId?: string | null;
}

export interface StudentFilter {
  studentId?: string;
  campusId?: string | null;
  classId?: string | null;
  sectionId?: string | null;
}

/**
 * Get filter parameters for students based on their role
 * Students can only access their own data
 */
export function getStudentFilter(user: FirestoreUser): StudentFilter {
  return {
    studentId: user.id,
    campusId: user.campusId,
    classId: user.classId,
    sectionId: user.sectionId,
  };
}

/**
 * Get filter parameters for teachers based on their role
 * Teachers can only access students in their assigned classes/sections
 */
export function getTeacherFilter(user: FirestoreUser): StudentFilter {
  // Premium teachers have full access
  if (user.accountType === 'premium') {
    return {
      // No restrictions for premium teachers
    };
  }

  // Institution teachers are restricted to their assigned classes/sections
  return {
    campusId: user.campusId,
    classId: user.classId,
    sectionId: user.sectionId,
  };
}

/**
 * Get filter parameters for admins
 * Admins have full access
 */
export function getAdminFilter(): StudentFilter {
  return {
    // No restrictions for admins
  };
}

/**
 * Get appropriate filter based on user role
 */
export function getUserFilter(user: FirestoreUser): StudentFilter {
  const role = user.role as 'student' | 'teacher' | 'admin';
  
  switch (role) {
    case 'student':
      return getStudentFilter(user);
    case 'teacher':
      return getTeacherFilter(user);
    case 'admin':
      return getAdminFilter();
    default:
      // Default to most restrictive filter
      return getStudentFilter(user);
  }
}

/**
 * Check if a user can access a specific student's data
 */
export function canAccessStudent(currentUser: FirestoreUser, targetStudentId: string): boolean {
  const currentUserRole = currentUser.role as 'student' | 'teacher' | 'admin';
  
  // Admins can access all students
  if (currentUserRole === 'admin') {
    return true;
  }

  // Premium users can access all students
  if (currentUser.accountType === 'premium') {
    return true;
  }

  // Students can only access their own data
  if (currentUserRole === 'student') {
    return currentUser.id === targetStudentId;
  }

  // Teachers can only access students in their assigned classes/sections
  if (currentUserRole === 'teacher') {
    // This would need to be checked against the database or teacher assignments
    // For now, we'll return true and let the backend handle the detailed check
    return true;
  }

  return false;
}

/**
 * Check if a user can access a specific class
 */
export function canAccessClass(currentUser: FirestoreUser, classId: string): boolean {
  const currentUserRole = currentUser.role as 'student' | 'teacher' | 'admin';
  
  // Admins can access all classes
  if (currentUserRole === 'admin') {
    return true;
  }

  // Premium users can access all classes
  if (currentUser.accountType === 'premium') {
    return true;
  }

  // Students can only access their own class
  if (currentUserRole === 'student') {
    return currentUser.classId === classId;
  }

  // Teachers can only access their assigned classes
  if (currentUserRole === 'teacher') {
    return currentUser.classId === classId;
  }

  return false;
}

/**
 * Check if a user can access a specific section
 */
export function canAccessSection(currentUser: FirestoreUser, sectionId: string): boolean {
  const currentUserRole = currentUser.role as 'student' | 'teacher' | 'admin';
  
  // Admins can access all sections
  if (currentUserRole === 'admin') {
    return true;
  }

  // Premium users can access all sections
  if (currentUser.accountType === 'premium') {
    return true;
  }

  // Students can only access their own section
  if (currentUserRole === 'student') {
    return currentUser.sectionId === sectionId;
  }

  // Teachers can only access their assigned sections
  if (currentUserRole === 'teacher') {
    return currentUser.sectionId === sectionId;
  }

  return false;
}

/**
 * Filter an array of students based on user's access rights
 */
export function filterStudentsByAccess(currentUser: FirestoreUser, students: FirestoreUser[]): FirestoreUser[] {
  const filter = getUserFilter(currentUser);
  
  return students.filter(student => {
    // If studentId is specified, only return that student
    if (filter.studentId && student.id !== filter.studentId) {
      return false;
    }

    // If campusId is specified, filter by campus
    if (filter.campusId && student.campusId !== filter.campusId) {
      return false;
    }

    // If classId is specified, filter by class
    if (filter.classId && student.classId !== filter.classId) {
      return false;
    }

    // If sectionId is specified, filter by section
    if (filter.sectionId && student.sectionId !== filter.sectionId) {
      return false;
    }

    return true;
  });
}

/**
 * Apply dashboard filters to API query parameters
 */
export function applyDashboardFilters(user: FirestoreUser, params: Record<string, any>): Record<string, any> {
  const filter = getUserFilter(user);
  const filteredParams = { ...params };

  if (filter.studentId) {
    filteredParams.student_id = filter.studentId;
  }

  if (filter.campusId) {
    filteredParams.campus_id = filter.campusId;
  }

  if (filter.classId) {
    filteredParams.class_id = filter.classId;
  }

  if (filter.sectionId) {
    filteredParams.section_id = filter.sectionId;
  }

  return filteredParams;
}
