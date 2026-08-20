import type { AvatarSettings } from '../types/avatarTypes'

interface AvatarSettingsPanelProps {
  settings: AvatarSettings
  onChange: (settings: AvatarSettings) => void
}

export function AvatarSettingsPanel({ settings, onChange }: AvatarSettingsPanelProps) {
  return (
    <section className="avatar-settings-panel avatar-glass">
      <h2>Settings</h2>
      <label>
        Mode
        <select
          value={settings.mode}
          onChange={(event) => onChange({ ...settings, mode: event.target.value as AvatarSettings['mode'] })}
        >
          <option value="friend">Friend Mode</option>
          <option value="formal">Formal Mode</option>
        </select>
      </label>
      <label>
        Language
        <select
          value={settings.language}
          onChange={(event) =>
            onChange({ ...settings, language: event.target.value as AvatarSettings['language'] })
          }
        >
          <option value="auto">Auto Detect</option>
          <option value="english">English</option>
          <option value="urdu">Urdu</option>
        </select>
      </label>
      <p className="avatar-settings-note">
        Friend mode allows casual emotional responses. Auto language returns Urdu for Urdu input and formal English for English input.
      </p>
    </section>
  )
}
