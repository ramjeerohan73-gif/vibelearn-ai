import type { OnboardingState, OnboardingStep } from '../types/onboarding'

const SESSION_KEY = 'vibelearn_session'

function normalizeStep(step: string): OnboardingStep {
  if (step === 'GUEST_PROFILE_CREATION' || step === 'ONBOARDING') return 'ENTRY'
  return step as OnboardingStep
}

export function saveSession(state: OnboardingState): void {
  if (state.currentStep !== 'DASHBOARD') return
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(state))
  } catch {
    /* ignore */
  }
}

export function loadSession(): OnboardingState | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as OnboardingState & { currentStep?: string }
    if (parsed.currentStep) parsed.currentStep = normalizeStep(parsed.currentStep)
    return parsed as OnboardingState
  } catch {
    return null
  }
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY)
}
