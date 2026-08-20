import { ReactNode } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useDashboardFilter } from '../../hooks/useDashboardFilter'

interface RoleBasedRouteProps {
  children: ReactNode
  allowedRoles?: ('student' | 'teacher' | 'admin')[]
  allowedAccountTypes?: ('premium' | 'institution')[]
  fallback?: ReactNode
}

export function RoleBasedRoute({ 
  children, 
  allowedRoles = ['student', 'teacher', 'admin'],
  allowedAccountTypes = ['premium', 'institution'],
  fallback 
}: RoleBasedRouteProps) {
  const { firestoreUser } = useAuth()
  const { hasAccess } = useDashboardFilter()

  if (!hasAccess) {
    return fallback || <div className="p-8 text-center text-slate-600">Loading...</div>
  }

  if (!firestoreUser) {
    return fallback || <div className="p-8 text-center text-slate-600">Loading user data...</div>
  }

  const userRole = firestoreUser.role as 'student' | 'teacher' | 'admin'
  const userAccountType = firestoreUser.accountType as 'premium' | 'institution'

  // Check role access
  if (!allowedRoles.includes(userRole)) {
    return fallback || (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="rounded-xl bg-white p-8 shadow-lg">
          <h2 className="mb-4 text-2xl font-bold text-slate-900">Access Denied</h2>
          <p className="text-slate-600">You don't have permission to access this page.</p>
        </div>
      </div>
    )
  }

  // Check account type access
  if (!allowedAccountTypes.includes(userAccountType)) {
    return fallback || (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="rounded-xl bg-white p-8 shadow-lg">
          <h2 className="mb-4 text-2xl font-bold text-slate-900">Account Type Restricted</h2>
          <p className="text-slate-600">This feature is not available for your account type.</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}

interface StudentOnlyRouteProps {
  children: ReactNode
  fallback?: ReactNode
}

export function StudentOnlyRoute({ children, fallback }: StudentOnlyRouteProps) {
  return (
    <RoleBasedRoute 
      allowedRoles={['student']} 
      fallback={fallback}
    >
      {children}
    </RoleBasedRoute>
  )
}

interface TeacherOnlyRouteProps {
  children: ReactNode
  fallback?: ReactNode
}

export function TeacherOnlyRoute({ children, fallback }: TeacherOnlyRouteProps) {
  return (
    <RoleBasedRoute 
      allowedRoles={['teacher', 'admin']} 
      fallback={fallback}
    >
      {children}
    </RoleBasedRoute>
  )
}

interface AdminOnlyRouteProps {
  children: ReactNode
  fallback?: ReactNode
}

export function AdminOnlyRoute({ children, fallback }: AdminOnlyRouteProps) {
  return (
    <RoleBasedRoute 
      allowedRoles={['admin']} 
      fallback={fallback}
    >
      {children}
    </RoleBasedRoute>
  )
}

interface PremiumOnlyRouteProps {
  children: ReactNode
  fallback?: ReactNode
}

export function PremiumOnlyRoute({ children, fallback }: PremiumOnlyRouteProps) {
  return (
    <RoleBasedRoute 
      allowedAccountTypes={['premium']} 
      fallback={fallback}
    >
      {children}
    </RoleBasedRoute>
  )
}

interface InstitutionOnlyRouteProps {
  children: ReactNode
  fallback?: ReactNode
}

export function InstitutionOnlyRoute({ children, fallback }: InstitutionOnlyRouteProps) {
  return (
    <RoleBasedRoute 
      allowedAccountTypes={['institution']} 
      fallback={fallback}
    >
      {children}
    </RoleBasedRoute>
  )
}
