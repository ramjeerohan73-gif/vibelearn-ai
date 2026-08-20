import { type ReactNode } from 'react'

/**
 * Centralized Design System for VibeLearn
 * This ensures all feature pages match the new homepage design
 */

// Color Palette (matches new homepage)
export const COLORS = {
  // Primary gradients
  primary: '#7c3aed',
  secondary: '#db2777',
  accent: '#f97316',
  
  // Gradient definitions
  gradients: {
    primary: 'linear-gradient(120deg, #7c3aed, #db2777, #f97316)',
    purplePink: 'linear-gradient(145deg, #8b5cf6, #a855f7)',
    orange: 'linear-gradient(145deg, #fb923c, #f97316)',
    green: 'linear-gradient(145deg, #34d399, #10b981)',
    blue: 'linear-gradient(145deg, #38bdf8, #3b82f6)',
  },
  
  // Text colors
  text: {
    primary: '#0f172a',
    secondary: '#475569',
    muted: '#94a3b8',
    light: '#f8fafc',
  },
  
  // Background colors
  bg: {
    light: '#f8fafc',
    dark: '#0f172a',
    glass: 'rgba(255, 255, 255, 0.55)',
    glassDark: 'rgba(30, 41, 59, 0.45)',
  },
} as const

// Typography
export const TYPOGRAPHY = {
  fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
  fontSizes: {
    xs: '0.75rem',
    sm: '0.875rem',
    base: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    '2xl': '1.5rem',
    '3xl': '1.875rem',
    '4xl': '2.25rem',
  },
  fontWeights: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    black: '900',
  },
} as const

// Spacing
export const SPACING = {
  xs: '0.5rem',
  sm: '0.75rem',
  md: '1rem',
  lg: '1.5rem',
  xl: '2rem',
  '2xl': '3rem',
} as const

// Border Radius
export const BORDER_RADIUS = {
  sm: '0.5rem',
  md: '0.75rem',
  lg: '1rem',
  xl: '1.5rem',
  '2xl': '1rem',
  full: '9999px',
} as const

// Shadows
export const SHADOWS = {
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
  glass: '0 10px 40px -12px rgba(80, 40, 120, 0.25)',
  glow: '0 0 30px rgba(124, 58, 237, 0.55)',
} as const

// Animation durations
export const ANIMATIONS = {
  fast: '0.2s',
  normal: '0.3s',
  slow: '0.5s',
  slower: '0.6s',
} as const

// CSS Class names for consistent styling
export const CSS_CLASSES = {
  // Background
  auroraBg: 'aurora-bg relative min-h-screen overflow-hidden bg-gray-50 dark:bg-gray-900',
  
  // Glass effect
  glass: 'glass',
  
  // Gradient text
  gradientText: 'gradient-text',
  
  // Cards
  card: 'glass rounded-2xl p-4 shadow-[0_10px_40px_-12px_rgba(80,40,120,0.25)]',
  
  // Buttons
  button: 'glass p-3 rounded-xl hover:bg-white/80 dark:hover:bg-gray-800/80 transition-colors',
  buttonPrimary: 'rounded-full bg-gradient-to-r from-purple-500 to-pink-500 px-5 py-2 text-sm font-semibold text-white shadow-md transition-all hover:shadow-lg',
  
  // Navigation
  navLink: 'text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors hover:text-gray-900 dark:hover:text-gray-100',
  
  // Typography
  heading: 'text-3xl font-black text-gray-900 dark:text-gray-100',
  subheading: 'text-xl font-bold text-gray-800 dark:text-gray-200',
  body: 'text-sm text-gray-600 dark:text-gray-400',
} as const

// Navigation helper - routes to NEW homepage
export function navigateToHomepage() {
  window.history.pushState({}, '', '/')
  window.dispatchEvent(new PopStateEvent('popstate'))
}

// Navigation helper - routes to specific feature
export function navigateToFeature(route: string) {
  window.history.pushState({}, '', route)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

// Reusable Feature Shell component with new homepage styling
interface FeatureShellProps {
  title: string
  subtitle?: string
  children: ReactNode
  showBackButton?: boolean
}

export function FeatureShell({ title, subtitle, children, showBackButton = true }: FeatureShellProps) {
  return (
    <div className={CSS_CLASSES.auroraBg}>
      {showBackButton && (
        <div className="fixed top-5 left-5 z-50">
          <button
            onClick={navigateToHomepage}
            className={CSS_CLASSES.button}
            aria-label="Back to homepage"
          >
            <svg className="w-6 h-6 text-gray-900 dark:text-gray-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        </div>
      )}
      
      <main className="relative z-10">
        <div className="max-w-7xl mx-auto px-5 py-5 md:px-8">
          <header className="mb-8">
            <h1 className={CSS_CLASSES.heading}>{title}</h1>
            {subtitle && <p className={CSS_CLASSES.body}>{subtitle}</p>}
          </header>
          {children}
        </div>
      </main>
    </div>
  )
}
