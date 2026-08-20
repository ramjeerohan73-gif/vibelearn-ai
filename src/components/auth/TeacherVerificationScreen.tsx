import { FormEvent, useState } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { useOnboarding } from '../../hooks/useOnboarding'
import { StepShell } from '../layout/StepShell'
import { GlassButton } from '../ui/GlassButton'
import { GlassInput } from '../ui/GlassInput'
import { ArrowLeft, Shield, Check } from '../ui/icons'

export function TeacherVerificationScreen() {
  const { dispatch } = useOnboarding()
  const { verifyInstitutionCredentials, loading, error: authError } = useAuth()
  const [campusId, setCampusId] = useState('')
  const [classId, setClassId] = useState('')
  const [sectionId, setSectionId] = useState('')
  const [secretCode, setSecretCode] = useState('')
  const [error, setError] = useState('')

  const submitVerification = async (event: FormEvent) => {
    event.preventDefault()
    if (!campusId || !classId || !sectionId || !secretCode) {
      setError('Please fill in all fields.')
      return
    }

    setError('')
    try {
      const session = await verifyInstitutionCredentials({
        campusId: campusId.trim(),
        classId: classId.trim(),
        sectionId: sectionId.trim(),
        secretCode: secretCode.trim(),
      })
      
      // Store verification data
      dispatch({ 
        type: 'SET_VERIFICATION_DATA', 
        data: {
          campusId: campusId.trim(),
          classId: classId.trim(),
          sectionId: sectionId.trim(),
          secretCode: secretCode.trim(),
        }
      })
      
      // If needs username, go to username creation
      if (session.needsUsername) {
        dispatch({ type: 'GO_TO_USERNAME_CREATION' })
        return
      }
      
      // Otherwise go to dashboard
      dispatch({ type: 'GO_TO_DASHBOARD' })
    } catch (verificationError) {
      setError(verificationError instanceof Error ? verificationError.message : 'Verification failed.')
    }
  }

  return (
    <StepShell maxWidth="md" centerTitle={false}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto w-full max-w-md"
      >
        <GlassButton
          variant="ghost"
          onClick={() => dispatch({ type: 'GO_TO_TEACHER_AUTH' })}
          className="mb-6 !px-0"
        >
          <span className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </span>
        </GlassButton>

        <div className="glass-panel p-8">
          <div className="mb-6 flex items-center gap-3 rounded-xl border bg-purple-50 px-4 py-3 border-purple-200">
            <span className="text-2xl">👨‍🏫</span>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Teacher Verification</p>
              <p className="font-bold text-purple-700">Institution Credentials</p>
            </div>
          </div>

          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Verify Your Account</h2>
              <p className="text-sm text-slate-600">Enter your institution details to unlock full access</p>
            </div>
          </div>

          <form onSubmit={submitVerification} className="space-y-5">
            <GlassInput
              label="Campus ID"
              type="text"
              placeholder="Enter your campus ID"
              value={campusId}
              onChange={(event) => setCampusId(event.target.value)}
            />
            <GlassInput
              label="Class ID"
              type="text"
              placeholder="Enter your class ID"
              value={classId}
              onChange={(event) => setClassId(event.target.value)}
            />
            <GlassInput
              label="Section ID"
              type="text"
              placeholder="Enter your section ID"
              value={sectionId}
              onChange={(event) => setSectionId(event.target.value)}
            />
            <GlassInput
              label="Secret Code"
              type="password"
              placeholder="Enter your secret code"
              value={secretCode}
              onChange={(event) => setSecretCode(event.target.value)}
            />

            {(error || authError) && (
              <p className="text-sm font-medium text-red-500" role="alert">
                {error || authError}
              </p>
            )}

            <GlassButton type="submit" variant="primary" fullWidth disabled={loading}>
              <span className="flex items-center justify-center gap-2">
                <Check className="h-4 w-4" />
                {loading ? 'Verifying...' : 'Verify & Continue'}
              </span>
            </GlassButton>
          </form>

          <p className="mt-5 text-xs leading-relaxed text-slate-500">
            Your institution credentials will be verified against our database. Contact your administrator if you don't have these details.
          </p>
        </div>
      </motion.div>
    </StepShell>
  )
}
