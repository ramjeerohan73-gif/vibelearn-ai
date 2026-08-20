import type { ReactNode } from 'react'
import { useThemeGlass } from '../../../hooks/useThemeAccent'

interface ThemeGlassProps {
  children: ReactNode
  className?: string
}

/** Panel with bg-white/70 + theme shade + backdrop-blur-md */
export function ThemeGlass({ children, className = '' }: ThemeGlassProps) {
  const glass = useThemeGlass()
  return <div className={`${glass} ${className}`.trim()}>{children}</div>
}
