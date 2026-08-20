export interface HomepageThemeAccent {
  gradient: string
  ring: string
  text: string
  shaderGlass: string
}

export function getHomepageThemeState() {
  return {
    theme: localStorage.getItem('vibelearn_student_dashboard_theme') || 'nova-ai',
    mode: localStorage.getItem('vibelearn_student_dashboard_mode') || 'white',
  }
}

export function getHomepageThemeAccent(): HomepageThemeAccent {
  return {
    gradient: 'from-[var(--dashboard-accent)] to-[var(--dashboard-accent-2)]',
    ring: 'ring-[var(--dashboard-accent)]',
    text: 'text-[var(--dashboard-accent)]',
    shaderGlass: 'border-[var(--dashboard-border)] bg-[var(--dashboard-card)]',
  }
}

export function returnToHomepage() {
  // Navigate to NEW homepage (root path)
  window.history.pushState({}, '', '/')
  window.dispatchEvent(new PopStateEvent('popstate'))
}
