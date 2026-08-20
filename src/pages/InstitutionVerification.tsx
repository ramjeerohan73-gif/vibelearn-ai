import { FormEvent, useState } from 'react'
import { motion } from 'framer-motion'
import { useOnboarding } from '../hooks/useOnboarding'
import { StepShell } from '../components/layout/StepShell'
import { GlassButton } from '../components/ui/GlassButton'
import { GlassInput } from '../components/ui/GlassInput'
import { ArrowLeft, Shield, User } from '../components/ui/icons'

export function InstitutionVerification() {
  const { state, dispatch } = useOnboarding()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [email, setEmail] = useState(() => sessionStorage.getItem('pending_verification_email') || '')
  const [password, setPassword] = useState(() => sessionStorage.getItem('pending_verification_password') || '')
  const [campus, setCampus] = useState('')
  const [classValue, setClassValue] = useState('')
  const [section, setSection] = useState('')

  const selectedRole = state.selectedRole as 'student' | 'teacher'

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    if (!email || !password || !campus || !classValue || !section) {
      setError('Please fill all fields')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Store verification data
      dispatch({
        type: 'SET_VERIFICATION_DATA',
        data: {
          campusId: campus,
          classId: classValue,
          sectionId: section,
          secretCode: '',
        },
      })

      // Navigate to appropriate verification screen based on role
      if (selectedRole === 'student') {
        dispatch({ type: 'GO_TO_STUDENT_VERIFICATION' })
      } else {
        dispatch({ type: 'GO_TO_TEACHER_VERIFICATION' })
      }
    } catch (err) {
      setError('Verification failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <StepShell maxWidth="md" centerTitle={false}>
      <motion.div className="mx-auto w-full max-w-md">

        <GlassButton variant="ghost" className="mb-6 !px-0">
          <span className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </span>
        </GlassButton>

        <div className="glass-panel p-8">

          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500 text-white">
              <User className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Institution Verification</h2>
              <p className="text-sm text-slate-600">Verify your campus, class, section</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            <GlassInput
              label="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={() => <Shield className="h-4 w-4" />}
            />

            <GlassInput
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={() => <Shield className="h-4 w-4" />}
            />

            <GlassInput
              label="Campus"
              type="text"
              placeholder="Enter your campus"
              value={campus}
              onChange={(e) => setCampus(e.target.value)}
            />

            <GlassInput
              label="Class"
              type="text"
              placeholder="Enter your class"
              value={classValue}
              onChange={(e) => setClassValue(e.target.value)}
            />

            <GlassInput
              label="Section"
              type="text"
              placeholder="Enter your section"
              value={section}
              onChange={(e) => setSection(e.target.value)}
            />

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <GlassButton type="submit" fullWidth>
              <span className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                {loading ? 'Verifying...' : 'Verify & Continue'}
              </span>
            </GlassButton>

          </form>
        </div>
      </motion.div>
    </StepShell>
  )
}