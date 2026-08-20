export type AppRole = 'student' | 'teacher' | 'premium_student' | 'admin' | 'user' | 'guest'
export type AccessMode = 'full' | 'limited'

export interface FirestoreUser {
  id: string
  email: string
  role: AppRole
  campusId: string
  classId: string
  sectionId: string
  secretCode: string
  verified: boolean
  createdAt: string
  lastLogin?: string
  accountType?: string
  parentEmail?: string
  // Extended properties for school/premium features
  classIds?: string[]
  premium?: boolean
  teacherId?: string | null
  schoolClass?: string | null
  section?: string | null
  campus?: string | null
}

export interface UserProfile {
  uid: string
  username: string
  interest: string
  gender: 'male' | 'female' | 'other'
  createdAt: string
}

export interface Activity {
  uid: string
  role: AppRole
  campusId: string
  classId: string
  sectionId: string
  timestamp: string
  action: string
}

export interface AuthSessionState {
  firebaseUid: string | null
  email: string | null
  role: AppRole | null
  accessMode: AccessMode
  firestoreUser: FirestoreUser | null
  userProfile: UserProfile | null
  isGuest: boolean
  needsVerification: boolean
  needsUsername: boolean
  pendingPremiumVerification?: boolean
}

export interface VerificationInput {
  campusId: string
  classId: string
  sectionId: string
  secretCode: string
}

export interface UsernameCreationInput {
  username: string
  interest: string
  gender: 'male' | 'female' | 'other'
}

// Additional types for premium/school features (currently unused but referenced)
export interface PremiumUserRecord {
  uid?: string
  id?: string
  email?: string
  role?: string
  class?: string
  section?: string
  campus?: string
  premium?: boolean
  isPremium?: boolean
  active?: boolean
  verified?: boolean
  createdAt?: string
}

export interface StudentActivityLog {
  uid?: string
  id?: string
  studentId?: string
  timestamp?: string
  createdAt?: string
  activity?: string
  metadata?: Record<string, unknown>
}

export interface StudentChatLog {
  uid?: string
  id?: string
  studentId?: string
  classId?: string
  question?: string
  answer?: string
  source?: string
  timestamp?: string
  createdAt?: string
  message?: string
  role?: 'user' | 'assistant'
}

export interface FirestoreClass {
  id: string
  name: string
  campusId: string
  teacherId: string | null
  students?: string[]
  createdAt: string
}

export type SchoolRole = 'admin' | 'teacher' | 'student'

export interface SchoolUser {
  uid: string
  email: string
  role: SchoolRole
  schoolId: string
  verified: boolean
}

export interface FeaturePermission {
  id: string
  label: string
  fullMode: boolean
  freeMode: boolean
}
