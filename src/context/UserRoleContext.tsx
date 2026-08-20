import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { useAuth } from './AuthContext'
import { useOnboarding } from '../hooks/useOnboarding'
import type { AppRole } from '../types/auth'
import type { UserRole } from '../types/onboarding'

interface UserRoleContextValue {
  activeRole: UserRole | null
  appRole: AppRole | null
  classId: string | null | undefined
  classIds: string[] | null | undefined
  isTeacher: boolean
  isStudent: boolean
  canAccessTeacherPortal: boolean
  canAccessStudentPortal: boolean
  isPremiumStudent: boolean | undefined
}

const UserRoleContext = createContext<UserRoleContextValue | null>(null)

export function UserRoleProvider({ children }: { children: ReactNode }) {
  const { state } = useOnboarding()
  const { role, isPremium, firebaseUid, classId, classIds } = useAuth()
  const activeRole = (role === 'teacher' || state.selectedRole === 'teacher' ? 'teacher' : state.selectedRole ?? 'student') as UserRole | null

  const value = useMemo(
    () => ({
      activeRole,
      appRole: role,
      classId,
      classIds,
      isTeacher: role === 'teacher',
      isStudent: role === 'user' || role === 'premium_student' || role === 'guest',
      canAccessTeacherPortal:
        Boolean(firebaseUid) &&
        state.isAuthenticated &&
        (role === 'teacher' || role === 'admin') &&
        (classIds?.length ?? 0) > 0,
      canAccessStudentPortal:
        state.isAuthenticated &&
        (role === 'guest' || role === 'user' || role === 'premium_student' || role === 'admin'),
      isPremiumStudent: role === 'premium_student' && isPremium,
    }),
    [activeRole, classId, classIds, firebaseUid, isPremium, role, state.isAuthenticated]
  )

  return <UserRoleContext.Provider value={value}>{children}</UserRoleContext.Provider>
}

export function useUserRole() {
  const context = useContext(UserRoleContext)
  if (!context) throw new Error('useUserRole must be used inside UserRoleProvider')
  return context
}
