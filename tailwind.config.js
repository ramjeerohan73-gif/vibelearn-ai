/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        vibe: {
          electric: '#2563eb',
          mint: '#10b981',
          purple: '#8b5cf6',
          coral: '#f472b6',
          slate: '#64748b',
          ink: '#0f172a',
        },
      },
      fontFamily: {
        display: ['Segoe UI', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glass': 'inset 0 1px 0 0 rgba(255,255,255,0.9), 0 8px 32px rgba(15,23,42,0.08)',
        'glass-hover': 'inset 0 1px 0 0 rgba(255,255,255,1), 0 16px 48px rgba(37,99,235,0.12)',
        'glow-blue': '0 0 0 1px rgba(37,99,235,0.2), 0 8px 32px rgba(37,99,235,0.15)',
        'glow-mint': '0 0 0 1px rgba(16,185,129,0.2), 0 8px 32px rgba(16,185,129,0.15)',
        'glow-purple': '0 0 0 1px rgba(139,92,246,0.2), 0 8px 32px rgba(139,92,246,0.15)',
        'glow-coral': '0 0 0 1px rgba(244,114,182,0.25), 0 8px 32px rgba(244,114,182,0.15)',
        'glow-amber': '0 0 0 1px rgba(251,191,36,0.3), 0 8px 32px rgba(251,191,36,0.2)',
      },
    },
  },
  plugins: [],
}
