import { useState } from 'react'
import { Avatar3D } from '../components/Avatar3D'
import '../styles/avatar.css'
import type { AvatarGender } from '../types/avatarTypes'
import { saveAvatarGender } from '../utils/avatarStorage'

export function AvatarSelectionPage() {
  const [selected, setSelected] = useState<AvatarGender>('male')

  const continueToExperience = () => {
    saveAvatarGender(selected)
    window.history.pushState({}, '', '/avatar/experience')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  return (
    <main className="avatar-module avatar-selection-page">
      <div className="avatar-particles" aria-hidden="true">
        {Array.from({ length: 24 }, (_, index) => (
          <span key={index} style={{ left: `${(index * 17) % 100}%`, top: `${(index * 29) % 100}%` }} />
        ))}
      </div>

      <div className="avatar-selection-shell">
        <header className="avatar-selection-header">
          <p className="avatar-eyebrow">VibeLearn AI Avatar System</p>
          <h1>Choose Your Learning Companion</h1>
          <p>Select a male or female avatar. Your companion will listen, think, and speak in realtime.</p>
        </header>

        <div className="avatar-selection-grid">
          {(['male', 'female'] as const).map((gender) => (
            <button
              key={gender}
              type="button"
              className={`avatar-select-card avatar-glass${selected === gender ? ' is-selected' : ''}`}
              onClick={() => setSelected(gender)}
            >
              <div className="avatar-select-preview">
                <Avatar3D gender={gender} animState="idle" speaking={false} />
              </div>
              <h2>{gender === 'male' ? '👨 Male Avatar' : '👩 Female Avatar'}</h2>
              <p>Voice, lip sync, gestures, and emotional responses</p>
            </button>
          ))}
        </div>

        <div className="avatar-selection-actions">
          <button type="button" className="avatar-neon-button avatar-neon-button--primary" onClick={continueToExperience}>
            Start Learning Now
          </button>
          <button
            type="button"
            className="avatar-neon-button avatar-neon-button--ghost"
            onClick={() => {
              window.history.pushState({}, '', '/')
              window.dispatchEvent(new PopStateEvent('popstate'))
            }}
          >
            Back to Home
          </button>
        </div>
      </div>
    </main>
  )
}
