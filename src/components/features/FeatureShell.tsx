import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { ArrowLeft, Sparkles } from '../ui/icons'
import { getHomepageThemeState } from '../student/views/homepageTheme'

interface FeatureShellProps {
  eyebrow: string
  title: string
  subtitle: string
  children: ReactNode
}

export function FeatureShell({ eyebrow, title, subtitle, children }: FeatureShellProps) {
  const { theme, mode } = getHomepageThemeState()

  return (
    <main
      className="student-voice-page feature-shell-page relative min-h-screen overflow-hidden"
      data-dashboard-theme={theme}
      data-dashboard-mode={mode}
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,color-mix(in_srgb,var(--dashboard-accent)_22%,transparent),transparent_28%),radial-gradient(circle_at_82%_8%,color-mix(in_srgb,var(--dashboard-accent-2)_20%,transparent),transparent_28%),radial-gradient(circle_at_45%_85%,color-mix(in_srgb,var(--dashboard-accent)_16%,transparent),transparent_30%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(var(--dashboard-border)_1px,transparent_1px),linear-gradient(90deg,var(--dashboard-border)_1px,transparent_1px)] bg-[size:44px_44px] opacity-25" />
        {Array.from({ length: 22 }).map((_, index) => (
          <motion.span
            key={index}
            className="absolute h-1 w-1 rounded-full bg-[var(--dashboard-accent-2)] shadow-[0_0_18px_var(--dashboard-glow)]"
            style={{
              left: `${(index * 37) % 100}%`,
              top: `${(index * 19) % 100}%`,
            }}
            animate={{ y: [-10, 16, -10], opacity: [0.25, 0.9, 0.25] }}
            transition={{ duration: 4 + (index % 5), repeat: Infinity, delay: index * 0.12 }}
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-[1540px] px-4 py-5 sm:px-6 lg:px-8">
        <header className="mb-6 flex flex-col gap-4 rounded-2xl border border-[var(--dashboard-border)] bg-[var(--dashboard-card)] p-4 text-[var(--dashboard-text)] shadow-[0_24px_80px_var(--dashboard-glow)] backdrop-blur-2xl sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => {
              window.history.pushState({}, '', '/')
              window.dispatchEvent(new PopStateEvent('popstate'))
            }}
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-[var(--dashboard-border)] bg-[var(--dashboard-card-strong)] px-3 py-2 text-sm font-semibold text-[var(--dashboard-text)] transition hover:border-[var(--dashboard-accent)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Home
          </button>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.28em] text-[var(--dashboard-accent)]">
              <Sparkles className="h-4 w-4" />
              {eyebrow}
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-[var(--dashboard-heading)] sm:text-5xl">
              {title}
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--dashboard-muted)] sm:text-base">
              {subtitle}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--dashboard-border)] bg-[var(--dashboard-card-strong)] px-4 py-3 text-right shadow-[0_0_40px_var(--dashboard-glow)]">
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--dashboard-muted)]">AI Core</p>
            <p className="text-2xl font-black text-[var(--dashboard-heading)]">Live</p>
          </div>
        </header>
        {children}
      </div>
    </main>
  )
}

export function GlassPanel({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`rounded-3xl border border-[var(--dashboard-border)] bg-[var(--dashboard-card)] text-[var(--dashboard-text)] shadow-[0_24px_90px_var(--dashboard-glow)] backdrop-blur-2xl ${className}`}
    >
      {children}
    </motion.section>
  )
}
