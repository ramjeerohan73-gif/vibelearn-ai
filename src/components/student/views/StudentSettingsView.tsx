import { motion } from 'framer-motion'
import { ArrowLeft, Moon, Sun } from '../../ui/icons'
import { useTheme } from '../../../context/ThemeContext'
import { returnToHomepage } from './homepageTheme'
import { useState, useEffect } from 'react'

type VoiceGender = 'male' | 'female' | 'auto'
type PersonalityMode = 'friend' | 'teacher' | 'exam_coach'
type SpeechSpeed = 'slow' | 'normal' | 'fast'
type TeachingStyle = 'direct' | 'guided'

interface VoiceTutorSettings {
  voiceGender: VoiceGender
  personalityMode: PersonalityMode
  speechSpeed: SpeechSpeed
  teachingStyle: TeachingStyle
}

const DEFAULT_SETTINGS: VoiceTutorSettings = {
  voiceGender: 'auto',
  personalityMode: 'friend',
  speechSpeed: 'normal',
  teachingStyle: 'guided'
}

export function StudentSettingsView() {
  const { theme, setTheme, themes } = useTheme()
  
  // Temporary state for settings (not applied until Apply is clicked)
  const [tempSettings, setTempSettings] = useState<VoiceTutorSettings>(DEFAULT_SETTINGS)
  
  // Applied settings (actual saved state)
  const [appliedSettings, setAppliedSettings] = useState<VoiceTutorSettings>(DEFAULT_SETTINGS)
  
  // Load saved settings on mount
  useEffect(() => {
    const saved = localStorage.getItem('voiceTutorSettings')
    if (saved) {
      const parsed = JSON.parse(saved)
      setAppliedSettings(parsed)
      setTempSettings(parsed)
    }
  }, [])

  const handleApplyChanges = () => {
    setAppliedSettings(tempSettings)
    localStorage.setItem('voiceTutorSettings', JSON.stringify(tempSettings))
    // TODO: Call backend API to update AI behavior configuration
  }

  const handleReset = () => {
    setTempSettings(appliedSettings)
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <button
        type="button"
        onClick={returnToHomepage}
        className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </button>
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="mt-1 text-slate-600">
          Configure your AI Voice Tutor and app preferences
        </p>
      </header>

      {/* AI Voice Tutor Settings Section */}
      <section className="glass p-6 rounded-2xl">
        <h2 className="mb-2 text-lg font-bold text-slate-800">AI Voice Tutor Settings</h2>
        <p className="mb-4 text-sm text-slate-500">
          Customize how the AI tutor speaks and teaches
        </p>

        <div className="space-y-6">
          {/* Voice Gender Selection */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Voice Gender
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['male', 'female', 'auto'] as VoiceGender[]).map((gender) => (
                <motion.button
                  key={gender}
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setTempSettings({ ...tempSettings, voiceGender: gender })}
                  className={`rounded-lg border-2 p-3 text-left transition-all duration-300 ${
                    tempSettings.voiceGender === gender
                      ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                      : 'border-white/80 bg-white/70 hover:border-purple-300'
                  }`}
                >
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 capitalize">
                    {gender}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Teacher Personality Mode */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Teacher Personality Mode
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['friend', 'teacher', 'exam_coach'] as PersonalityMode[]).map((mode) => (
                <motion.button
                  key={mode}
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setTempSettings({ ...tempSettings, personalityMode: mode })}
                  className={`rounded-lg border-2 p-3 text-left transition-all duration-300 ${
                    tempSettings.personalityMode === mode
                      ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                      : 'border-white/80 bg-white/70 hover:border-purple-300'
                  }`}
                >
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 capitalize">
                    {mode.replace('_', ' ')}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Speech Speed Control */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Speech Speed
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['slow', 'normal', 'fast'] as SpeechSpeed[]).map((speed) => (
                <motion.button
                  key={speed}
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setTempSettings({ ...tempSettings, speechSpeed: speed })}
                  className={`rounded-lg border-2 p-3 text-left transition-all duration-300 ${
                    tempSettings.speechSpeed === speed
                      ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                      : 'border-white/80 bg-white/70 hover:border-purple-300'
                  }`}
                >
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 capitalize">
                    {speed}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Teaching Style Preference */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Teaching Style Preference
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['direct', 'guided'] as TeachingStyle[]).map((style) => (
                <motion.button
                  key={style}
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setTempSettings({ ...tempSettings, teachingStyle: style })}
                  className={`rounded-lg border-2 p-3 text-left transition-all duration-300 ${
                    tempSettings.teachingStyle === style
                      ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                      : 'border-white/80 bg-white/70 hover:border-purple-300'
                  }`}
                >
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 capitalize">
                    {style === 'direct' ? 'Direct Answer Mode' : 'Guided Learning Mode'}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Apply Changes Button */}
          <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleApplyChanges}
              className="flex-1 rounded-xl bg-purple-600 px-4 py-3 text-sm font-semibold text-white hover:bg-purple-700 transition-colors"
            >
              Apply Changes
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleReset}
              className="rounded-xl border-2 border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Reset
            </motion.button>
          </div>
        </div>
      </section>

      {/* Theme Settings Section (Existing) */}
      <section className="glass p-6 rounded-2xl">
        <h2 className="mb-2 text-lg font-bold text-slate-800">Theme</h2>
        <p className="mb-4 text-sm text-slate-500">
          Select a theme — the entire website will transform to match
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Object.values(themes).map((themeConfig) => (
            <motion.button
              key={themeConfig.id}
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setTheme(themeConfig.id)}
              className={`rounded-xl border-2 p-4 text-left transition-all duration-300 ${
                theme === themeConfig.id
                  ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                  : 'border-white/80 bg-white/70 hover:border-purple-300'
              }`}
            >
              <div
                className="mb-2 h-8 w-8 rounded-lg"
                style={{ background: themeConfig.gradient }}
              />
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{themeConfig.name}</span>
            </motion.button>
          ))}
        </div>
      </section>
    </div>
  )
}
