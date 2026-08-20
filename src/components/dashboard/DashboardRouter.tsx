import { useOnboarding } from '../../hooks/useOnboarding'
import { GatewayScreen } from '../gateway/GatewayScreen'
import { ConfidenceDashboard } from './ConfidenceDashboard'
import { LanguageDashboard } from './LanguageDashboard'
import { NewHomepage } from '../new-homepage/NewHomepage'
import { TeacherDashboard } from './TeacherDashboard'

export function DashboardRouter() {
  const { state } = useOnboarding()

  console.log('DashboardRouter: Rendering with state:', state)

  // Default to student dashboard if no role is set but user is at dashboard step
  const role = state.selectedRole || 'student'

  console.log('DashboardRouter: Using role:', role)

  switch (role) {
    case 'student':
      console.log('DashboardRouter: Rendering NewHomepage')
      return <NewHomepage />
    case 'confidence':
      return <ConfidenceDashboard />
    case 'teacher':
      return <TeacherDashboard />
    case 'language':
      return <LanguageDashboard />
    default:
      console.log('DashboardRouter: Rendering NewHomepage as default')
      return <NewHomepage />
  }
}
