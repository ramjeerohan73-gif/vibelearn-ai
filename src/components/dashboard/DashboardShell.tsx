import { motion } from 'framer-motion'
import { LayoutGrid, RotateCcw } from '../ui/icons'
import type { ReactNode } from 'react'
import { getPersonaTagline } from '../../data/aiUsername'
import { getRoleCard } from '../../data/roleCards'
import { useOnboarding } from '../../hooks/useOnboarding'
import { ACCENT_STYLES } from '../../theme/accentStyles'
import { StepShell } from '../layout/StepShell'
import { GlassButton } from '../ui/GlassButton'
import { SchoolBucksWallet } from './SchoolBucksWallet'

interface DashboardShellProps {
  children: ReactNode
  commandCenterTitle: string
}

export function DashboardShell({
  children,
  commandCenterTitle,
}: DashboardShellProps) {
  const { state, resetApp } = useOnboarding()
  const roleCard = getRoleCard(state.selectedRole)
  const accent = roleCard ? ACCENT_STYLES[roleCard.accent] : ACCENT_STYLES.blue

  const displayName = state.isGuest
    ? state.guestProfile.username || 'Explorer'
    : state.email.split('@')[0] || 'User'

  const tagline = state.isGuest
    ? getPersonaTagline(state.guestProfile.persona)
    : 'Your premium VibeLearn workspace is ready — shine bright and learn loud.'

  return (
    <StepShell maxWidth="7xl" centerTitle={false}>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between"
      >
        <div>
          <p className="text-sm font-medium text-slate-500">
            {state.isGuest ? 'Guest session' : 'Authenticated'}
            {roleCard && ` · ${roleCard.emoji} ${roleCard.title}`}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Welcome Back, {displayName}!{' '}
            <span aria-hidden>👋</span>
          </h1>
          <p className="mt-3 max-w-2xl text-slate-600">{tagline}</p>
        </div>
        <GlassButton variant="secondary" onClick={resetApp} className="shrink-0 self-start">
          <span className="flex items-center gap-2">
            <RotateCcw className="h-4 w-4" />
            Start over
          </span>
        </GlassButton>
      </motion.div>

      <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className={`glass-panel p-6 sm:p-8 ${accent.glow}`}
          >
            <div className="mb-6 flex items-center gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${accent.gradient} text-white shadow-lg`}
              >
                <LayoutGrid className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Feature Command Center
                </p>
                <h2 className={`text-xl font-bold ${accent.text}`}>
                  {commandCenterTitle}
                </h2>
              </div>
            </div>

            {roleCard && (
              <ul className="grid gap-3 sm:grid-cols-2">
                {roleCard.features.map((feature, i) => (
                  <motion.li
                    key={feature.title}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.12 + i * 0.06 }}
                    className="flex gap-3 rounded-xl border border-white/80 bg-white/60 p-4 shadow-inner shadow-white/90 transition-shadow hover:shadow-glass-hover"
                  >
                    <span className="text-xl">{feature.icon}</span>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {feature.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">{feature.subtitle}</p>
                    </div>
                  </motion.li>
                ))}
              </ul>
            )}
          </motion.section>
        </div>

        <SchoolBucksWallet />
      </div>

      {children}
    </StepShell>
  )
}
