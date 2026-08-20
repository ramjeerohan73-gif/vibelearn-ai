import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

type ThemeId = 'neo-tech' | 'dream-glow' | 'professional-smart' | 'cyber-titan' | 'aurora-bloom' | 'elite-scholar' | 'nova-ai' | 'ocean-blue' | 'midnight' | 'galaxy' | 'sunset' | 'forest' | 'lavender' | 'rose' | 'arctic' | 'solar'

interface ThemeConfig {
  id: ThemeId
  name: string
  primary: string
  secondary: string
  accent: string
  background: string
  gradient: string
}

const THEMES: Record<ThemeId, ThemeConfig> = {
  'neo-tech': {
    id: 'neo-tech',
    name: 'Neo Tech',
    primary: '#7c3aed',
    secondary: '#db2777',
    accent: '#f97316',
    background: '#f9fafb',
    gradient: 'linear-gradient(120deg, #7c3aed, #db2777, #f97316)',
  },
  'dream-glow': {
    id: 'dream-glow',
    name: 'Dream Glow',
    primary: '#ec4899',
    secondary: '#8b5cf6',
    accent: '#f472b6',
    background: '#fdf2f8',
    gradient: 'linear-gradient(120deg, #ec4899, #8b5cf6, #f472b6)',
  },
  'professional-smart': {
    id: 'professional-smart',
    name: 'Professional Smart',
    primary: '#3b82f6',
    secondary: '#6366f1',
    accent: '#0ea5e9',
    background: '#eff6ff',
    gradient: 'linear-gradient(120deg, #3b82f6, #6366f1, #0ea5e9)',
  },
  'cyber-titan': {
    id: 'cyber-titan',
    name: 'Cyber Titan',
    primary: '#10b981',
    secondary: '#14b8a6',
    accent: '#34d399',
    background: '#ecfdf5',
    gradient: 'linear-gradient(120deg, #10b981, #14b8a6, #34d399)',
  },
  'aurora-bloom': {
    id: 'aurora-bloom',
    name: 'Aurora Bloom',
    primary: '#f97316',
    secondary: '#fb923c',
    accent: '#fbbf24',
    background: '#fff7ed',
    gradient: 'linear-gradient(120deg, #f97316, #fb923c, #fbbf24)',
  },
  'elite-scholar': {
    id: 'elite-scholar',
    name: 'Elite Scholar',
    primary: '#8b5cf6',
    secondary: '#a855f7',
    accent: '#c084fc',
    background: '#f5f3ff',
    gradient: 'linear-gradient(120deg, #8b5cf6, #a855f7, #c084fc)',
  },
  'nova-ai': {
    id: 'nova-ai',
    name: 'Nova AI',
    primary: '#06b6d4',
    secondary: '#0891b2',
    accent: '#22d3ee',
    background: '#ecfeff',
    gradient: 'linear-gradient(120deg, #06b6d4, #0891b2, #22d3ee)',
  },
  'ocean-blue': {
    id: 'ocean-blue',
    name: 'Ocean Blue',
    primary: '#0284c7',
    secondary: '#0369a1',
    accent: '#0ea5e9',
    background: '#f0f9ff',
    gradient: 'linear-gradient(120deg, #0284c7, #0369a1, #0ea5e9)',
  },
  'midnight': {
    id: 'midnight',
    name: 'Midnight',
    primary: '#1e1b4b',
    secondary: '#312e81',
    accent: '#4338ca',
    background: '#1e1b4b',
    gradient: 'linear-gradient(120deg, #1e1b4b, #312e81, #4338ca)',
  },
  'galaxy': {
    id: 'galaxy',
    name: 'Galaxy',
    primary: '#7c3aed',
    secondary: '#4c1d95',
    accent: '#8b5cf6',
    background: '#2e1065',
    gradient: 'linear-gradient(120deg, #7c3aed, #4c1d95, #8b5cf6)',
  },
  'sunset': {
    id: 'sunset',
    name: 'Sunset',
    primary: '#f97316',
    secondary: '#ea580c',
    accent: '#fbbf24',
    background: '#fff7ed',
    gradient: 'linear-gradient(120deg, #f97316, #ea580c, #fbbf24)',
  },
  'forest': {
    id: 'forest',
    name: 'Forest',
    primary: '#166534',
    secondary: '#15803d',
    accent: '#22c55e',
    background: '#f0fdf4',
    gradient: 'linear-gradient(120deg, #166534, #15803d, #22c55e)',
  },
  'lavender': {
    id: 'lavender',
    name: 'Lavender',
    primary: '#a78bfa',
    secondary: '#8b5cf6',
    accent: '#c4b5fd',
    background: '#faf5ff',
    gradient: 'linear-gradient(120deg, #a78bfa, #8b5cf6, #c4b5fd)',
  },
  'rose': {
    id: 'rose',
    name: 'Rose',
    primary: '#e11d48',
    secondary: '#be123c',
    accent: '#f43f5e',
    background: '#fff1f2',
    gradient: 'linear-gradient(120deg, #e11d48, #be123c, #f43f5e)',
  },
  'arctic': {
    id: 'arctic',
    name: 'Arctic',
    primary: '#0891b2',
    secondary: '#0e7490',
    accent: '#06b6d4',
    background: '#ecfeff',
    gradient: 'linear-gradient(120deg, #0891b2, #0e7490, #06b6d4)',
  },
  'solar': {
    id: 'solar',
    name: 'Solar',
    primary: '#ca8a04',
    secondary: '#a16207',
    accent: '#eab308',
    background: '#fefce8',
    gradient: 'linear-gradient(120deg, #ca8a04, #a16207, #eab308)',
  },
}

interface ThemeContextValue {
  theme: ThemeId
  setTheme: (theme: ThemeId) => void
  themeConfig: ThemeConfig
  themes: typeof THEMES
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

const STORAGE_KEY = 'vibelearn_theme'

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return (stored as ThemeId) || 'neo-tech'
    } catch {
      return 'neo-tech'
    }
  })

  const setTheme = (newTheme: ThemeId) => {
    setThemeState(newTheme)
    localStorage.setItem(STORAGE_KEY, newTheme)
  }

  const themeConfig = THEMES[theme]

  useEffect(() => {
    // Apply CSS variables to root for global theme support
    const root = document.documentElement
    root.style.setProperty('--theme-primary', themeConfig.primary)
    root.style.setProperty('--theme-secondary', themeConfig.secondary)
    root.style.setProperty('--theme-accent', themeConfig.accent)
    root.style.setProperty('--theme-background', themeConfig.background)
    root.style.setProperty('--theme-gradient', themeConfig.gradient)
    
    // Apply theme to body background
    document.body.style.backgroundColor = themeConfig.background
  }, [themeConfig])

  return (
    <ThemeContext.Provider value={{ theme, setTheme, themeConfig, themes: THEMES }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return context
}
