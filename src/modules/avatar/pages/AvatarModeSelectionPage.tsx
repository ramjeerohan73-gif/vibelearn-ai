import { useState } from 'react'
import { motion } from 'framer-motion'
import '../styles/avatar.css'

export function AvatarModeSelectionPage() {
  const [selectedMode, setSelectedMode] = useState<'avatar' | 'no-avatar' | null>(null)

  const handleModeSelect = (mode: 'avatar' | 'no-avatar') => {
    setSelectedMode(mode)
    if (mode === 'avatar') {
      window.history.pushState({}, '', '/avatar/select')
      window.dispatchEvent(new PopStateEvent('popstate'))
    } else {
      window.history.pushState({}, '', '/avatar/no-avatar')
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
  }

  const handleBack = () => {
    window.history.pushState({}, '', '/')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  return (
    <main className="avatar-module avatar-mode-selection-page">
      <div className="avatar-particles" aria-hidden="true">
        {Array.from({ length: 24 }, (_, index) => (
          <span key={index} style={{ left: `${(index * 17) % 100}%`, top: `${(index * 29) % 100}%` }} />
        ))}
      </div>

      <div className="avatar-selection-shell">
        <header className="avatar-selection-header">
          <p className="avatar-eyebrow">VibeLearn AI Learning System</p>
          <h1>Choose Your Learning Experience</h1>
          <p>Select how you want to interact with your AI tutor</p>
        </header>

        <div className="avatar-mode-grid">
          <motion.button
            type="button"
            className={`avatar-mode-card avatar-glass${selectedMode === 'avatar' ? ' is-selected' : ''}`}
            onClick={() => handleModeSelect('avatar')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="avatar-mode-icon">🎭</div>
            <h2>Talk With Avatar</h2>
            <p>Interactive 3D avatar with realistic animations, lip-sync, and human-like expressions</p>
            <ul className="avatar-mode-features">
              <li>✓ Realistic 3D avatar</li>
              <li>✓ Natural lip-sync</li>
              <li>✓ Facial expressions</li>
              <li>✓ Customizable appearance</li>
            </ul>
          </motion.button>

          <motion.button
            type="button"
            className={`avatar-mode-card avatar-glass${selectedMode === 'no-avatar' ? ' is-selected' : ''}`}
            onClick={() => handleModeSelect('no-avatar')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="avatar-mode-icon">🎙️</div>
            <h2>Talk Without Avatar</h2>
            <p>Voice-only interaction with AI tutor. Focus on conversation without visual distractions</p>
            <ul className="avatar-mode-features">
              <li>✓ Voice input/output</li>
              <li>✓ Real-time responses</li>
              <li>✓ Wave animations</li>
              <li>✓ Lightweight experience</li>
            </ul>
          </motion.button>
        </div>

        <div className="avatar-selection-actions">
          <button
            type="button"
            className="avatar-neon-button avatar-neon-button--ghost"
            onClick={handleBack}
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </main>
  )
}
