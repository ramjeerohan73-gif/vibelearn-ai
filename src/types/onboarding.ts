export type OnboardingStep =
  | 'LANDING'
  | 'ENTRY'
  | 'STUDENT_AUTH'
  | 'TEACHER_AUTH'
  | 'STUDENT_VERIFICATION'
  | 'TEACHER_VERIFICATION'
  | 'PARENT_EMAIL'
  | 'USERNAME_CREATION'
  | 'DASHBOARD'

export type UserRole = 'student' | 'teacher' | 'confidence' | 'language'

export type RoleAccent = 'blue' | 'purple' | 'coral' | 'mint' | 'green' | 'orange' | 'pink' | 'red'

export type AgeBracket = 'child' | 'teen' | 'adult' | 'senior' | 'kids' | 'teens' | 'young-adults' | 'adults'
export type Persona = 'friendly' | 'strict' | 'encouraging' | 'professional' | 'cool-trendy' | 'professional-academic' | 'motivator' | 'calm-friendly'

export interface OnboardingState {
  currentStep: OnboardingStep
  selectedRole: UserRole | null
  isGuest: boolean
  isAuthenticated: boolean
  email: string
  password: string
  verificationData: {
    campusId: string
    classId: string
    sectionId: string
    secretCode: string
  } | null
  accessMode?: 'full' | 'limited'
  guestProfile?: any
  username?: string
}

export const initialOnboardingState: OnboardingState = {
  currentStep: 'STUDENT_AUTH',
  selectedRole: 'student',
  isGuest: false,
  isAuthenticated: false,
  email: '',
  password: '',
  verificationData: null,
  accessMode: 'full',
  guestProfile: null,
}

export type OnboardingAction =
  | { type: 'SELECT_ROLE'; role: UserRole }
  | { type: 'GO_TO_LANDING' }
  | { type: 'GO_TO_ENTRY' }
  | { type: 'GO_TO_STUDENT_AUTH' }
  | { type: 'GO_TO_TEACHER_AUTH' }
  | { type: 'GO_TO_STUDENT_VERIFICATION' }
  | { type: 'GO_TO_TEACHER_VERIFICATION' }
  | { type: 'GO_TO_PARENT_EMAIL' }
  | { type: 'GO_TO_USERNAME_CREATION' }
  | { type: 'GO_TO_DASHBOARD' }
  | { type: 'CONTINUE_AS_GUEST' }
  | { type: 'SET_EMAIL'; email: string }
  | { type: 'SET_PASSWORD'; password: string }
  | { type: 'SET_VERIFICATION_DATA'; data: { campusId: string; classId: string; sectionId: string; secretCode: string } }
  | { type: 'HYDRATE'; payload: OnboardingState }
  | { type: 'RESET' }
  | { type: 'GO_TO_AUTH' }
  | { type: 'AUTH_SESSION_RESOLVED' }
  | { type: 'SET_ACCESS_MODE'; accessMode: 'full' | 'limited' }
  | { type: 'COMPLETE_ONBOARDING' }
  | { type: 'UPDATE_GUEST_PROFILE'; username: string }
  | { type: 'GO_TO_GATEWAY' }
