import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { getUserFilter, filterStudentsByAccess, applyDashboardFilters, canAccessStudent, canAccessClass, canAccessSection } from '../services/dashboardFilterService';

/**
 * Hook for dashboard filtering based on user role and access rights
 */
export function useDashboardFilter() {
  const { firestoreUser } = useAuth();

  const userFilter = useMemo(() => {
    if (!firestoreUser) {
      return null;
    }
    return getUserFilter(firestoreUser);
  }, [firestoreUser]);

  const filterStudents = useMemo(() => {
    return (students: any[]) => {
      if (!firestoreUser) {
        return [];
      }
      return filterStudentsByAccess(firestoreUser, students);
    };
  }, [firestoreUser]);

  const applyFilters = useMemo(() => {
    return (params: Record<string, any>) => {
      if (!firestoreUser) {
        return params;
      }
      return applyDashboardFilters(firestoreUser, params);
    };
  }, [firestoreUser]);

  const checkStudentAccess = useMemo(() => {
    return (studentId: string) => {
      if (!firestoreUser) {
        return false;
      }
      return canAccessStudent(firestoreUser, studentId);
    };
  }, [firestoreUser]);

  const checkClassAccess = useMemo(() => {
    return (classId: string) => {
      if (!firestoreUser) {
        return false;
      }
      return canAccessClass(firestoreUser, classId);
    };
  }, [firestoreUser]);

  const checkSectionAccess = useMemo(() => {
    return (sectionId: string) => {
      if (!firestoreUser) {
        return false;
      }
      return canAccessSection(firestoreUser, sectionId);
    };
  }, [firestoreUser]);

  return {
    userFilter,
    filterStudents,
    applyFilters,
    checkStudentAccess,
    checkClassAccess,
    checkSectionAccess,
    hasAccess: !!firestoreUser,
  };
}
