import type { AccessMode, AppRole, FeaturePermission, SchoolRole } from '../types/auth'

const freeFeatureIds = new Set([
  'visualization-learning',
  'ai-chat',
  'ai-speaking-feature',
  'student-weakness-detector-basic',
  'settings',
])

export const featurePermissions: FeaturePermission[] = [
  { id: 'visualization-learning', label: 'Notes', fullMode: true, freeMode: true },
  { id: 'ai-chat', label: 'AI Chat', fullMode: true, freeMode: true },
  { id: 'ai-speaking-feature', label: 'AI Speaking Feature', fullMode: true, freeMode: true },
  { id: 'settings', label: 'Setting', fullMode: true, freeMode: true },
  { id: 'daily-limit', label: 'Show Your Daily Limit', fullMode: true, freeMode: false },
  { id: 'student-weakness-detector-basic', label: 'Student Weakness Detector', fullMode: true, freeMode: true },
  { id: 'notebook', label: 'Lifelong Learning Notebook', fullMode: true, freeMode: false },
  { id: 'homework-solver', label: 'Homework Solver', fullMode: true, freeMode: false },
  { id: 'instant-notes', label: 'Instant Notes Generator', fullMode: true, freeMode: false },
  { id: 'ai-speaking-practice', label: 'AI Speaking Practice', fullMode: true, freeMode: false },
  { id: 'ai-public-speaking', label: 'AI Public Speaking', fullMode: true, freeMode: true },
  { id: 'brain-game', label: 'Brain Game', fullMode: true, freeMode: false },
  { id: 'daily-plan', label: 'Daily Plan', fullMode: true, freeMode: false },
]

export function resolveFeatureId(label: string) {
  return featurePermissions.find((feature) => feature.label === label)?.id ?? label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export function canOpenFeature(accessMode: AccessMode, label: string) {
  if (accessMode === 'full') return true
  return freeFeatureIds.has(resolveFeatureId(label))
}

export function canRoleOpenPremium(role: AppRole) {
  return role === 'premium_student' || role === 'teacher' || role === 'admin'
}

export function canAccessRolePage(role: SchoolRole | null | undefined, requestedRole: SchoolRole) {
  return role === requestedRole
}
