import { useTheme } from '../../context/ThemeContext'

export function Footer() {
  const { themeConfig } = useTheme()

  const handleNavigate = (route: string) => {
    window.history.pushState({}, '', route)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  return (
    <footer className="relative z-10 mt-auto">
      <div className="mx-auto max-w-7xl px-5 py-8 md:px-8">
        <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-200/50 dark:border-gray-700/50 pt-8">
          {/* Legal Links */}
          <nav className="flex flex-wrap items-center justify-center gap-6 md:gap-8" aria-label="Legal">
            <button
              onClick={() => handleNavigate('/privacy-policy')}
              className="text-sm font-medium text-gray-600 dark:text-gray-400 transition-colors hover:text-gray-900 dark:hover:text-gray-100"
            >
              Privacy Policy
            </button>
            <button
              onClick={() => handleNavigate('/terms-and-conditions')}
              className="text-sm font-medium text-gray-600 dark:text-gray-400 transition-colors hover:text-gray-900 dark:hover:text-gray-100"
            >
              Terms & Conditions
            </button>
            <button
              onClick={() => handleNavigate('/cookie-policy')}
              className="text-sm font-medium text-gray-600 dark:text-gray-400 transition-colors hover:text-gray-900 dark:hover:text-gray-100"
            >
              Cookie Policy
            </button>
          </nav>

          {/* Copyright */}
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
            © 2026 VibeLearn AI. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
