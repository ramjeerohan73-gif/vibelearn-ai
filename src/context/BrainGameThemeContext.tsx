import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type BrainGameTheme = 
  | 'cyber-blue'
  | 'neon-purple'
  | 'galactic-black'
  | 'electric-red'
  | 'matrix-green'
  | 'sakura-pink'
  | 'lavender-dream'
  | 'aurora-glow'
  | 'rose-gold'
  | 'moonlight-violet'
  | 'crystal-white'
  | 'ocean-wave'
  | 'sunset-fire'
  | 'royal-gold'
  | 'holographic-neon'

export interface BrainGameThemeConfig {
  id: BrainGameTheme
  name: string
  category: 'boys' | 'girls' | 'universal'
  primary: string
  secondary: string
  accent: string
  background: string
  text: string
  glass: string
  glow: string
  gradient: string
}

const BRAIN_GAME_THEMES: Record<BrainGameTheme, BrainGameThemeConfig> = {
  'cyber-blue': {
    id: 'cyber-blue',
    name: 'Cyber Blue',
    category: 'boys',
    primary: '#00d4ff',
    secondary: '#0066cc',
    accent: '#00ffff',
    background: '#0a0e1a',
    text: '#ffffff',
    glass: 'rgba(0, 212, 255, 0.1)',
    glow: 'rgba(0, 212, 255, 0.6)',
    gradient: 'from-cyan-400 to-blue-600',
  },
  'neon-purple': {
    id: 'neon-purple',
    name: 'Neon Purple',
    category: 'boys',
    primary: '#bf00ff',
    secondary: '#6600cc',
    accent: '#ff00ff',
    background: '#0f0a1a',
    text: '#ffffff',
    glass: 'rgba(191, 0, 255, 0.1)',
    glow: 'rgba(191, 0, 255, 0.6)',
    gradient: 'from-purple-500 to-pink-600',
  },
  'galactic-black': {
    id: 'galactic-black',
    name: 'Galactic Black',
    category: 'boys',
    primary: '#1a1a2e',
    secondary: '#0f0f1a',
    accent: '#4a4a6a',
    background: '#000000',
    text: '#e0e0e0',
    glass: 'rgba(74, 74, 106, 0.15)',
    glow: 'rgba(74, 74, 106, 0.4)',
    gradient: 'from-gray-800 to-gray-900',
  },
  'electric-red': {
    id: 'electric-red',
    name: 'Electric Red',
    category: 'boys',
    primary: '#ff0044',
    secondary: '#cc0033',
    accent: '#ff4444',
    background: '#1a0a0a',
    text: '#ffffff',
    glass: 'rgba(255, 0, 68, 0.1)',
    glow: 'rgba(255, 0, 68, 0.6)',
    gradient: 'from-red-500 to-orange-600',
  },
  'matrix-green': {
    id: 'matrix-green',
    name: 'Matrix Green',
    category: 'boys',
    primary: '#00ff00',
    secondary: '#00cc00',
    accent: '#44ff44',
    background: '#0a1a0a',
    text: '#00ff00',
    glass: 'rgba(0, 255, 0, 0.1)',
    glow: 'rgba(0, 255, 0, 0.6)',
    gradient: 'from-green-500 to-emerald-600',
  },
  'sakura-pink': {
    id: 'sakura-pink',
    name: 'Sakura Pink',
    category: 'girls',
    primary: '#ffb7c5',
    secondary: '#ff69b4',
    accent: '#ff91a4',
    background: '#1a0f14',
    text: '#ffeef5',
    glass: 'rgba(255, 183, 197, 0.15)',
    glow: 'rgba(255, 183, 197, 0.5)',
    gradient: 'from-pink-300 to-rose-400',
  },
  'lavender-dream': {
    id: 'lavender-dream',
    name: 'Lavender Dream',
    category: 'girls',
    primary: '#e6e6fa',
    secondary: '#b19cd9',
    accent: '#c4aef9',
    background: '#0f0f1a',
    text: '#f0e6ff',
    glass: 'rgba(230, 230, 250, 0.12)',
    glow: 'rgba(230, 230, 250, 0.4)',
    gradient: 'from-purple-300 to-indigo-400',
  },
  'aurora-glow': {
    id: 'aurora-glow',
    name: 'Aurora Glow',
    category: 'girls',
    primary: '#00ff88',
    secondary: '#00ccff',
    accent: '#88ffcc',
    background: '#0a1a14',
    text: '#e0ffe8',
    glass: 'rgba(0, 255, 136, 0.1)',
    glow: 'rgba(0, 255, 136, 0.5)',
    gradient: 'from-teal-400 to-cyan-500',
  },
  'rose-gold': {
    id: 'rose-gold',
    name: 'Rose Gold',
    category: 'girls',
    primary: '#b76e79',
    secondary: '#e8b4b8',
    accent: '#d4a5a5',
    background: '#1a1214',
    text: '#ffe8e8',
    glass: 'rgba(183, 110, 121, 0.15)',
    glow: 'rgba(183, 110, 121, 0.5)',
    gradient: 'from-rose-400 to-amber-300',
  },
  'moonlight-violet': {
    id: 'moonlight-violet',
    name: 'Moonlight Violet',
    category: 'girls',
    primary: '#9d4edd',
    secondary: '#7b2cbf',
    accent: '#c77dff',
    background: '#120a1a',
    text: '#f0e6ff',
    glass: 'rgba(157, 78, 221, 0.12)',
    glow: 'rgba(157, 78, 221, 0.5)',
    gradient: 'from-violet-500 to-purple-600',
  },
  'crystal-white': {
    id: 'crystal-white',
    name: 'Crystal White',
    category: 'universal',
    primary: '#ffffff',
    secondary: '#e0e0e0',
    accent: '#f0f0f0',
    background: '#1a1a2e',
    text: '#ffffff',
    glass: 'rgba(255, 255, 255, 0.1)',
    glow: 'rgba(255, 255, 255, 0.4)',
    gradient: 'from-white to-gray-200',
  },
  'ocean-wave': {
    id: 'ocean-wave',
    name: 'Ocean Wave',
    category: 'universal',
    primary: '#00b4d8',
    secondary: '#0077b6',
    accent: '#48cae4',
    background: '#0a141a',
    text: '#e0f7ff',
    glass: 'rgba(0, 180, 216, 0.12)',
    glow: 'rgba(0, 180, 216, 0.5)',
    gradient: 'from-cyan-500 to-blue-600',
  },
  'sunset-fire': {
    id: 'sunset-fire',
    name: 'Sunset Fire',
    category: 'universal',
    primary: '#ff6b35',
    secondary: '#f7931e',
    accent: '#ff8c42',
    background: '#1a120a',
    text: '#ffe8d6',
    glass: 'rgba(255, 107, 53, 0.12)',
    glow: 'rgba(255, 107, 53, 0.5)',
    gradient: 'from-orange-500 to-red-500',
  },
  'royal-gold': {
    id: 'royal-gold',
    name: 'Royal Gold',
    category: 'universal',
    primary: '#ffd700',
    secondary: '#ffb700',
    accent: '#ffdf00',
    background: '#1a140a',
    text: '#fff8e0',
    glass: 'rgba(255, 215, 0, 0.12)',
    glow: 'rgba(255, 215, 0, 0.5)',
    gradient: 'from-yellow-400 to-amber-500',
  },
  'holographic-neon': {
    id: 'holographic-neon',
    name: 'Holographic Neon',
    category: 'universal',
    primary: '#ff00ff',
    secondary: '#00ffff',
    accent: '#ff0080',
    background: '#0a0a1a',
    text: '#ffffff',
    glass: 'rgba(255, 0, 255, 0.1)',
    glow: 'rgba(255, 0, 255, 0.6)',
    gradient: 'from-fuchsia-500 via-purple-500 to-cyan-500',
  },
}

interface BrainGameThemeContextValue {
  theme: BrainGameTheme
  themeConfig: BrainGameThemeConfig
  setTheme: (theme: BrainGameTheme) => void
  themesByCategory: Record<'boys' | 'girls' | 'universal', BrainGameThemeConfig[]>
}

const BrainGameThemeContext = createContext<BrainGameThemeContextValue | null>(null)

const STORAGE_KEY = 'vibelearn_brain_game_theme'
const DEFAULT_THEME: BrainGameTheme = 'cyber-blue'

export function BrainGameThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<BrainGameTheme>(DEFAULT_THEME)

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as BrainGameTheme | null
    if (saved && BRAIN_GAME_THEMES[saved]) {
      setThemeState(saved)
    }
  }, [])

  const setTheme = (newTheme: BrainGameTheme) => {
    setThemeState(newTheme)
    localStorage.setItem(STORAGE_KEY, newTheme)
  }

  const themesByCategory = {
    boys: Object.values(BRAIN_GAME_THEMES).filter(t => t.category === 'boys'),
    girls: Object.values(BRAIN_GAME_THEMES).filter(t => t.category === 'girls'),
    universal: Object.values(BRAIN_GAME_THEMES).filter(t => t.category === 'universal'),
  }

  const value: BrainGameThemeContextValue = {
    theme,
    themeConfig: BRAIN_GAME_THEMES[theme],
    setTheme,
    themesByCategory,
  }

  return <BrainGameThemeContext.Provider value={value}>{children}</BrainGameThemeContext.Provider>
}

export function useBrainGameTheme() {
  const context = useContext(BrainGameThemeContext)
  if (!context) {
    throw new Error('useBrainGameTheme must be used within BrainGameThemeProvider')
  }
  return context
}
