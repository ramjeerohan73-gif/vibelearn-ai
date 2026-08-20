import type { RoleAccent } from '../types/onboarding'

export const ACCENT_STYLES: Record<
  RoleAccent,
  {
    border: string
    hover: string
    text: string
    glow: string
    gradient: string
    featureDot: string
  }
> = {
  blue: {
    border: 'border-blue-200/80 hover:border-blue-400',
    hover: 'hover:shadow-glow-blue',
    text: 'text-blue-600',
    glow: 'shadow-glow-blue',
    gradient: 'from-blue-500 to-cyan-400',
    featureDot: 'bg-blue-400',
  },
  coral: {
    border: 'border-pink-200/80 hover:border-pink-400',
    hover: 'hover:shadow-glow-coral',
    text: 'text-pink-500',
    glow: 'shadow-glow-coral',
    gradient: 'from-pink-500 to-rose-400',
    featureDot: 'bg-pink-400',
  },
  purple: {
    border: 'border-violet-200/80 hover:border-violet-400',
    hover: 'hover:shadow-glow-purple',
    text: 'text-violet-600',
    glow: 'shadow-glow-purple',
    gradient: 'from-violet-500 to-purple-400',
    featureDot: 'bg-violet-400',
  },
  mint: {
    border: 'border-emerald-200/80 hover:border-emerald-400',
    hover: 'hover:shadow-glow-mint',
    text: 'text-emerald-600',
    glow: 'shadow-glow-mint',
    gradient: 'from-emerald-500 to-teal-400',
    featureDot: 'bg-emerald-400',
  },
  green: {
    border: 'border-green-200/80 hover:border-green-400',
    hover: 'hover:shadow-glow-green',
    text: 'text-green-600',
    glow: 'shadow-glow-green',
    gradient: 'from-green-500 to-emerald-400',
    featureDot: 'bg-green-400',
  },
  orange: {
    border: 'border-orange-200/80 hover:border-orange-400',
    hover: 'hover:shadow-glow-orange',
    text: 'text-orange-600',
    glow: 'shadow-glow-orange',
    gradient: 'from-orange-500 to-red-400',
    featureDot: 'bg-orange-400',
  },
  pink: {
    border: 'border-pink-200/80 hover:border-pink-400',
    hover: 'hover:shadow-glow-pink',
    text: 'text-pink-600',
    glow: 'shadow-glow-pink',
    gradient: 'from-pink-500 to-rose-400',
    featureDot: 'bg-pink-400',
  },
  red: {
    border: 'border-red-200/80 hover:border-red-400',
    hover: 'hover:shadow-glow-red',
    text: 'text-red-600',
    glow: 'shadow-glow-red',
    gradient: 'from-red-500 to-orange-400',
    featureDot: 'bg-red-400',
  },
}
