import type { AccessMode } from '../types/auth'
import { canOpenFeature } from './roleService'

export const ROUTE_FEATURE_MAP: Record<string, string> = {
  '/homework-solver': 'Homework Solver',
  '/ai-speaking-practice': 'AI Speaking Practice',
  '/ai-public-speaking': 'AI Public Speaking',
  '/ai-public-speaking/body-check': 'AI Public Speaking',
  '/ai-public-speaking/arena': 'AI Public Speaking',
  '/ai-public-speaking/report': 'AI Public Speaking',
  '/ai-public-speaking/report/previous': 'AI Public Speaking',
  '/student-locker': 'Locker',
  '/voice-flashcards': 'Voice-Driven Formula & Definition Flashcards',
  '/weakness-detector': 'Student Weakness Detector',
  '/instant-notes': 'Instant Notes Generator',
  '/brain-game': 'Brain Game',
}

const PUBLIC_PATHS = new Set([
  '/',
  '/about-us',
  '/privacy-policy',
  '/terms-and-conditions',
  '/cookie-policy',
  '/avatar',
  '/avatar/select',
  '/avatar/experience',
  '/premium-verification',
])

export function isPublicPath(pathname: string): boolean {
  if (PUBLIC_PATHS.has(pathname)) return true
  if (pathname.startsWith('/avatar')) return true
  return false
}

export function canAccessRoute(pathname: string, accessMode: AccessMode, isAuthenticated: boolean): boolean {
  if (!isAuthenticated) return isPublicPath(pathname)

  const featureLabel = ROUTE_FEATURE_MAP[pathname]
  if (!featureLabel) return true
  return canOpenFeature(accessMode, featureLabel)
}

export function getLockedFeatureLabel(pathname: string): string | null {
  return ROUTE_FEATURE_MAP[pathname] ?? null
}
