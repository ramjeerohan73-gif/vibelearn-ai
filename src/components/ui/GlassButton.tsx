import { motion, type HTMLMotionProps } from 'framer-motion'
import type { ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'guest'

interface GlassButtonProps extends HTMLMotionProps<'button'> {
  children: ReactNode
  variant?: Variant
  fullWidth?: boolean
}

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-gradient-to-r from-blue-600 to-violet-600 border-transparent text-white shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30',
  secondary:
    'glass-card border-slate-200/80 text-slate-800 hover:shadow-glass-hover hover:border-blue-300',
  ghost:
    'bg-transparent border-transparent text-slate-600 hover:text-slate-900 hover:bg-white/60',
  guest:
    'glass-card border-emerald-200/80 text-emerald-700 hover:shadow-glow-mint hover:border-emerald-400',
}

export function GlassButton({
  children,
  variant = 'primary',
  fullWidth,
  className = '',
  ...props
}: GlassButtonProps) {
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`rounded-xl border px-5 py-3 text-sm font-semibold transition-shadow duration-300 sm:text-base ${
        fullWidth ? 'w-full' : ''
      } ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  )
}
