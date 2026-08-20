import type { ThemeAccentId } from '../../types/student'

/** Fixed gradient for START / START CLASS — never changes with theme */
export const ACTION_BUTTON_GRADIENT =
  'from-blue-600 via-violet-600 to-fuchsia-500'

export interface ThemeAccentOption {
  id: ThemeAccentId
  name: string
  gradient: string
  ring: string
  text: string
  /** Glass panels: white base + theme shade (backdrop-blur-md) */
  shaderGlass: string
  /** Very subtle ambient wash over white page (not full background swap) */
  ambientTint: string
  capsuleGlow: string
  backgroundDark: string
}

export const THEME_ACCENTS: ThemeAccentOption[] = [
  {
    id: 'emerald',
    name: 'Emerald',
    gradient: 'from-emerald-400 to-teal-500',
    ring: 'ring-emerald-400',
    text: 'text-emerald-600',
    shaderGlass: 'bg-emerald-50/70',
    ambientTint: 'bg-emerald-50/25',
    capsuleGlow: 'from-emerald-400 via-teal-400 to-cyan-400',
    backgroundDark: 'bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-900',
  },
  {
    id: 'electric-blue',
    name: 'Electric Blue',
    gradient: 'from-blue-500 to-cyan-400',
    ring: 'ring-blue-500',
    text: 'text-blue-600',
    shaderGlass: 'bg-blue-50/70',
    ambientTint: 'bg-blue-50/25',
    capsuleGlow: 'from-blue-400 via-cyan-400 to-violet-400',
    backgroundDark: 'bg-gradient-to-br from-blue-950 via-slate-900 to-slate-900',
  },
  {
    id: 'amber',
    name: 'Amber',
    gradient: 'from-amber-400 to-orange-400',
    ring: 'ring-amber-400',
    text: 'text-amber-600',
    shaderGlass: 'bg-amber-50/70',
    ambientTint: 'bg-amber-50/25',
    capsuleGlow: 'from-amber-400 via-orange-400 to-yellow-400',
    backgroundDark: 'bg-gradient-to-br from-amber-950 via-slate-900 to-slate-900',
  },
  {
    id: 'rose',
    name: 'Rose Pink',
    gradient: 'from-rose-400 to-pink-500',
    ring: 'ring-rose-400',
    text: 'text-rose-500',
    shaderGlass: 'bg-pink-50/70',
    ambientTint: 'bg-pink-50/25',
    capsuleGlow: 'from-pink-400 via-rose-400 to-fuchsia-400',
    backgroundDark: 'bg-gradient-to-br from-pink-950 via-slate-900 to-slate-900',
  },
  {
    id: 'violet',
    name: 'Deep Violet',
    gradient: 'from-violet-500 to-purple-600',
    ring: 'ring-violet-500',
    text: 'text-violet-600',
    shaderGlass: 'bg-violet-50/70',
    ambientTint: 'bg-violet-50/25',
    capsuleGlow: 'from-violet-400 via-purple-400 to-indigo-400',
    backgroundDark: 'bg-gradient-to-br from-violet-950 via-slate-900 to-slate-900',
  },
  {
    id: 'indigo',
    name: 'Indigo',
    gradient: 'from-indigo-500 to-blue-600',
    ring: 'ring-indigo-500',
    text: 'text-indigo-600',
    shaderGlass: 'bg-indigo-50/70',
    ambientTint: 'bg-indigo-50/25',
    capsuleGlow: 'from-indigo-400 via-blue-400 to-violet-400',
    backgroundDark: 'bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-900',
  },
  {
    id: 'orange',
    name: 'Sunset Orange',
    gradient: 'from-orange-400 to-red-400',
    ring: 'ring-orange-400',
    text: 'text-orange-600',
    shaderGlass: 'bg-orange-50/70',
    ambientTint: 'bg-orange-50/25',
    capsuleGlow: 'from-orange-400 via-red-400 to-amber-400',
    backgroundDark: 'bg-gradient-to-br from-orange-950 via-slate-900 to-slate-900',
  },
  {
    id: 'mint',
    name: 'Mint Green',
    gradient: 'from-green-400 to-emerald-300',
    ring: 'ring-green-400',
    text: 'text-green-600',
    shaderGlass: 'bg-emerald-50/70',
    ambientTint: 'bg-green-50/25',
    capsuleGlow: 'from-green-400 via-emerald-400 to-teal-400',
    backgroundDark: 'bg-gradient-to-br from-green-950 via-slate-900 to-slate-900',
  },
]

export function getAccentById(id: ThemeAccentId) {
  return THEME_ACCENTS.find((a) => a.id === id) ?? THEME_ACCENTS[1]
}

/** Page shell: white stays white in bright/simple modes; only dark mode swaps base */
export function getPageBaseClass(
  displayMode: 'bright' | 'dark' | 'simple-white'
): string {
  if (displayMode === 'dark') return getAccentById('electric-blue').backgroundDark
  return 'bg-white'
}

export function getAmbientTintClass(
  accentId: ThemeAccentId,
  displayMode: 'bright' | 'dark' | 'simple-white'
): string {
  if (displayMode === 'dark') return 'bg-transparent'
  return getAccentById(accentId).ambientTint
}
