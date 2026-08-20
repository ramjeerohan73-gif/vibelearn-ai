import { type ReactNode } from 'react'
import { useAuth } from '../../context/AuthContext'
import { canAccessRoute } from '../../services/accessControlService'
import { Lock } from '../ui/icons'

interface ProtectedFeatureRouteProps {
  pathname: string
  children: ReactNode
}

export function ProtectedFeatureRoute({ pathname, children }: ProtectedFeatureRouteProps) {
  const { accessMode, loading, firebaseUid } = useAuth()

  console.log('ProtectedFeatureRoute: pathname:', pathname)
  console.log('ProtectedFeatureRoute: accessMode:', accessMode)
  console.log('ProtectedFeatureRoute: loading:', loading)
  console.log('ProtectedFeatureRoute: firebaseUid:', firebaseUid)
  console.log('ProtectedFeatureRoute: canAccessRoute:', canAccessRoute(pathname, accessMode, true))

  if (loading) {
    console.log('ProtectedFeatureRoute: Loading state, showing verification screen')
    return (
      <main className="premium-lock-screen">
        <p>Verifying session...</p>
      </main>
    )
  }

  if (!firebaseUid) {
    console.log('ProtectedFeatureRoute: No firebaseUid, redirecting to /')
    window.history.replaceState({}, '', '/')
    window.dispatchEvent(new PopStateEvent('popstate'))
    return (
      <main className="premium-lock-screen">
        <p>Redirecting to sign in...</p>
      </main>
    )
  }

  if (!canAccessRoute(pathname, accessMode, true)) {
    console.log('ProtectedFeatureRoute: Cannot access route, showing premium lock screen')
    return (
      <main className="premium-lock-screen" role="alert">
        <div className="premium-lock-card">
          <Lock className="premium-lock-icon" />
          <h1>Premium Access Required</h1>
          <p>This feature is available for premium students only.</p>
          <button
            type="button"
            onClick={() => {
              window.history.pushState({}, '', '/')
              window.dispatchEvent(new PopStateEvent('popstate'))
            }}
          >
            Back to Dashboard
          </button>
        </div>
      </main>
    )
  }

  console.log('ProtectedFeatureRoute: Access granted, rendering children')
  return <>{children}</>
}
