import {
  initialOnboardingState,
  type OnboardingAction,
  type OnboardingState,
} from '../types/onboarding'

export function onboardingReducer(
  state: OnboardingState,
  action: OnboardingAction
): OnboardingState {
  switch (action.type) {
    case 'SELECT_ROLE':
      return { ...state, selectedRole: action.role }
    case 'GO_TO_LANDING':
      return { ...state, currentStep: 'LANDING' }
    case 'GO_TO_ENTRY':
      return { ...state, currentStep: 'ENTRY' }
    case 'GO_TO_STUDENT_AUTH':
      return { ...state, currentStep: 'STUDENT_AUTH', selectedRole: 'student' }
    case 'GO_TO_TEACHER_AUTH':
      return { ...state, currentStep: 'TEACHER_AUTH', selectedRole: 'teacher' }
    case 'GO_TO_STUDENT_VERIFICATION':
      return { ...state, currentStep: 'STUDENT_VERIFICATION' }
    case 'GO_TO_TEACHER_VERIFICATION':
      return { ...state, currentStep: 'TEACHER_VERIFICATION' }
    case 'GO_TO_PARENT_EMAIL':
      return { ...state, currentStep: 'PARENT_EMAIL' }
    case 'GO_TO_USERNAME_CREATION':
      console.log('onboardingReducer: GO_TO_USERNAME_CREATION dispatched, current step:', state.currentStep)
      return { ...state, currentStep: 'USERNAME_CREATION' }
    case 'GO_TO_DASHBOARD':
      return { ...state, currentStep: 'DASHBOARD', selectedRole: state.selectedRole || 'student', isAuthenticated: true }
    case 'CONTINUE_AS_GUEST':
      return {
        ...state,
        currentStep: 'DASHBOARD',
        selectedRole: 'student',
        isGuest: true,
        isAuthenticated: true,
      }
    case 'SET_EMAIL':
      return { ...state, email: action.email }
    case 'SET_PASSWORD':
      return { ...state, password: action.password }
    case 'SET_VERIFICATION_DATA':
      return { ...state, verificationData: action.data }
    case 'HYDRATE':
      return action.payload
    case 'RESET':
      return { ...initialOnboardingState }
    case 'GO_TO_AUTH':
      return { ...state, currentStep: 'STUDENT_AUTH' }
    case 'AUTH_SESSION_RESOLVED':
      // Don't override if we're going to username creation
      if (state.currentStep === 'USERNAME_CREATION') {
        return state
      }
      return { ...state, currentStep: 'DASHBOARD' }
    case 'SET_ACCESS_MODE':
      return { ...state, accessMode: action.accessMode }
    case 'COMPLETE_ONBOARDING':
      return { ...state, currentStep: 'DASHBOARD' }
    case 'UPDATE_GUEST_PROFILE':
      return { ...state, username: action.username }
    case 'GO_TO_GATEWAY':
      return { ...state, currentStep: 'ENTRY' }
    default:
      return state
  }
}
