import { FormEvent, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../hooks/useAuth'
import { useOnboarding } from '../hooks/useOnboarding'
import { GlassButton } from '../components/ui/GlassButton'
import { GlassInput } from '../components/ui/GlassInput'
import { GraduationCap, Shield } from '../components/ui/icons'

export function PremiumVerification() {
  const { email, premiumRecord, loading, error, verifyPremiumAccess, logout } = useAuth()
  const { dispatch } = useOnboarding()
  const [schoolClass, setSchoolClass] = useState('')
  const [section, setSection] = useState('')
  const [campus, setCampus] = useState('')
  const [localError, setLocalError] = useState('')

  const expectedRole = useMemo(() => premiumRecord?.role ?? 'student', [premiumRecord?.role])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!email || !schoolClass.trim() || !section.trim() || !campus.trim()) {
      setLocalError('Enter class, section, and campus to verify premium access.')
      return
    }

    setLocalError('')
    try {
      if (!verifyPremiumAccess) {
        setLocalError('Premium verification not available')
        return
      }
      await verifyPremiumAccess({
        email: email ?? '',
        class: schoolClass,
        section,
        campus,
      })
      dispatch({ type: 'AUTH_SESSION_RESOLVED' })
      window.history.replaceState({}, '', '/')
      window.dispatchEvent(new PopStateEvent('popstate'))
    } catch (verificationError) {
      setLocalError(verificationError instanceof Error ? verificationError.message : 'Verification failed.')
    }
  }

  return (
    <main className="premium-verification-page">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="premium-verification-card glass-panel"
      >
        <div className="premium-verification-icon">
          {expectedRole === 'teacher' ? <GraduationCap /> : <Shield />}
        </div>
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-blue-500">Premium Verification</p>
        <h1>Confirm Your School Access</h1>
        <p>
          {expectedRole === 'teacher'
            ? 'Teacher dashboard access is unlocked after your assigned class, section, and campus match the premium database.'
            : 'Full website access is unlocked after your class, section, and campus match the premium database.'}
        </p>

        <form onSubmit={submit} className="premium-verification-form">
          <GlassInput
            label="Class"
            placeholder="10"
            value={schoolClass}
            onChange={(event) => setSchoolClass(event.target.value)}
          />
          <GlassInput
            label="Section"
            placeholder="A"
            value={section}
            onChange={(event) => setSection(event.target.value.toUpperCase())}
          />
          <GlassInput
            label="Campus"
            placeholder="Main"
            value={campus}
            onChange={(event) => setCampus(event.target.value)}
          />
          {(localError || error) && <p className="premium-verification-error">{localError || error}</p>}
          <GlassButton type="submit" variant="primary" fullWidth disabled={loading}>
            {loading ? 'Verifying...' : 'Verify Premium Access'}
          </GlassButton>
        </form>

        <button
          type="button"
          className="premium-verification-secondary"
          onClick={() => void logout()}
        >
          Use a different account
        </button>
      </motion.section>
    </main>
  )
}
