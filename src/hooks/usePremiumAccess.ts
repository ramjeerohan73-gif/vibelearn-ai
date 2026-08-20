import { useMemo } from 'react'
import { useAuth } from './useAuth'
import { canOpenFeature } from '../services/roleService'

export function usePremiumAccess() {
  const auth = useAuth()

  return useMemo(() => ({
    accessMode: auth.accessMode,
    isPremium: auth.isPremium ?? false,
    isTeacher: auth.role === 'teacher',
    isPremiumStudent: auth.role === 'premium_student',
    pendingPremiumVerification: auth.pendingPremiumVerification ?? false,
    premiumRecord: auth.premiumRecord ?? null,
    canOpenFeature: (label: string) => canOpenFeature(auth.accessMode, label),
  }), [auth.accessMode, auth.isPremium, auth.pendingPremiumVerification, auth.premiumRecord, auth.role])
}
