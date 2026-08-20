import { useTheme } from '../context/ThemeContext'

export function useThemeAccent() {
  const { themeConfig } = useTheme()
  return themeConfig
}

/** Glass surface: white/70 + theme shade + blur */
export function useThemeGlass() {
  return 'rounded-2xl border border-white/80 glass shadow-glass backdrop-blur-md'
}
