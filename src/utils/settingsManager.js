const SETTINGS_KEY = 'vibelearn_settings'

const DEFAULT_SETTINGS = {
  voiceSelection: 'friendly', // friendly | formal | energetic
  speakingSpeed: 'normal', // slow | normal | fast
  tutorPersonality: 'teacher', // teacher | friend | mentor
  language: 'en-US', // auto-detect | en-US | ur-PK | hi-IN
  difficultyLevel: 'intermediate', // beginner | intermediate | advanced
  explanationStyle: 'step-by-step', // step-by-step | summary | story-based
  microphoneMode: 'push-to-talk', // push-to-talk | always-listening
  fontSize: 'medium', // small | medium | large
  darkMode: true, // true | false
  backgroundMusic: false, // true | false
}

const VOICE_PROFILES = {
  friendly: { pitch: 1.1, rate: 1.0 },
  formal: { pitch: 0.9, rate: 0.9 },
  energetic: { pitch: 1.3, rate: 1.15 },
}

const SPEAKING_SPEEDS = {
  slow: 0.7,
  normal: 1.0,
  fast: 1.3,
}

const PERSONALITY_PREFIXES = {
  teacher: 'Explain formally in steps:',
  friend: 'Answer casually and encouragingly:',
  mentor: 'Guide student to think through:',
}

const DIFFICULTY_LENGTHS = {
  beginner: 1,
  intermediate: 3,
  advanced: 999,
}

const FONT_SIZES = {
  small: '14px',
  medium: '16px',
  large: '19px',
}

export function getSettings() {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY)
    if (stored) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) }
    }
  } catch (error) {
    console.error('Error reading settings:', error)
  }
  return { ...DEFAULT_SETTINGS }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  } catch (error) {
    console.error('Error saving settings:', error)
  }
}

export function updateSetting(key, value) {
  const settings = getSettings()
  settings[key] = value
  saveSettings(settings)
  return settings
}

export function getVoiceProfile() {
  const settings = getSettings()
  return VOICE_PROFILES[settings.voiceSelection] || VOICE_PROFILES.friendly
}

export function getSpeakingRate() {
  const settings = getSettings()
  return SPEAKING_SPEEDS[settings.speakingSpeed] || SPEAKING_SPEEDS.normal
}

export function getPersonalityPrefix() {
  const settings = getSettings()
  return PERSONALITY_PREFIXES[settings.tutorPersonality] || PERSONALITY_PREFIXES.teacher
}

export function getDifficultyLength() {
  const settings = getSettings()
  return DIFFICULTY_LENGTHS[settings.difficultyLevel] || DIFFICULTY_LENGTHS.intermediate
}

export function getFontSize() {
  const settings = getSettings()
  return FONT_SIZES[settings.fontSize] || FONT_SIZES.medium
}

export function getLanguage() {
  const settings = getSettings()
  return settings.language
}

export function isDarkMode() {
  const settings = getSettings()
  return settings.darkMode
}

export function isBackgroundMusicEnabled() {
  const settings = getSettings()
  return settings.backgroundMusic
}

export function getMicrophoneMode() {
  const settings = getSettings()
  return settings.microphoneMode
}

export function getExplanationStyle() {
  const settings = getSettings()
  return settings.explanationStyle
}
