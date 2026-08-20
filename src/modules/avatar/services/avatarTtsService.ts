import type { AvatarGender, AvatarLanguageMode } from '../types/avatarTypes'

export interface SpeakOptions {
  text: string
  gender: AvatarGender
  language: AvatarLanguageMode
  voiceSpeed?: 'slow' | 'normal' | 'fast'
  voiceStyle?: 'friendly' | 'professional' | 'energetic' | 'calm'
  onStart?: () => void
  onEnd?: () => void
  onLipSync?: (intensity: number) => void
}

let activeUtterance: SpeechSynthesisUtterance | null = null
let lipSyncTimer = 0

function resolveSpeechLanguage(language: AvatarLanguageMode) {
  if (language === 'urdu') return 'ur-PK'
  if (language === 'hindi') return 'hi-IN'
  if (language === 'english') return 'en-US'
  return 'en-US'
}

function pickVoice(gender: AvatarGender, language: AvatarLanguageMode) {
  if (!('speechSynthesis' in window)) return null
  const voices = window.speechSynthesis.getVoices()
  if (!voices.length) return null

  const langPrefix = language === 'urdu' ? 'ur' : 'en'
  const langVoices = voices.filter((voice) => voice.lang.toLowerCase().startsWith(langPrefix))
  const pool = langVoices.length ? langVoices : voices

  const femalePattern = /female|woman|zira|aria|samantha|susan|hazel/i
  const malePattern = /male|man|david|mark|guy|ryan|george/i

  const genderMatch = pool.find((voice) =>
    gender === 'female' ? femalePattern.test(voice.name) : malePattern.test(voice.name)
  )
  if (genderMatch) return genderMatch

  const natural = pool.find((voice) => /natural|premium|google|neural/i.test(voice.name))
  return natural ?? pool[0] ?? null
}

function startLipSyncLoop(onLipSync?: (intensity: number) => void) {
  stopLipSyncLoop()
  if (!onLipSync) return

  const tick = () => {
    const intensity = 0.35 + Math.random() * 0.65
    onLipSync(intensity)
    lipSyncTimer = window.setTimeout(tick, 90 + Math.random() * 80)
  }
  tick()
}

function stopLipSyncLoop() {
  if (lipSyncTimer) {
    window.clearTimeout(lipSyncTimer)
    lipSyncTimer = 0
  }
}

export function stopAvatarSpeech() {
  stopLipSyncLoop()
  if (activeUtterance) activeUtterance.onend = null
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
  activeUtterance = null
}

export function speakAvatarResponse(options: SpeakOptions): Promise<void> {
  const { text, gender, language, voiceSpeed = 'normal', voiceStyle = 'friendly', onStart, onEnd, onLipSync } = options

  return new Promise((resolve) => {
    stopAvatarSpeech()

    if (!('speechSynthesis' in window)) {
      onStart?.()
      startLipSyncLoop(onLipSync)
      const duration = Math.min(12000, Math.max(1800, text.length * 48))
      globalThis.setTimeout(() => {
        stopLipSyncLoop()
        onLipSync?.(0)
        onEnd?.()
        resolve()
      }, duration)
      return
    }

    const finish = () => {
      stopLipSyncLoop()
      onLipSync?.(0)
      onEnd?.()
      activeUtterance = null
      resolve()
    }

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = voiceSpeed === 'slow' ? 0.78 : voiceSpeed === 'fast' ? 1.18 : language === 'urdu' ? 0.92 : 0.98
    utterance.pitch = voiceStyle === 'energetic' ? 1.16 : voiceStyle === 'calm' ? 0.88 : gender === 'female' ? 1.12 : 0.92
    utterance.lang = resolveSpeechLanguage(language)
    utterance.voice = pickVoice(gender, language)

    utterance.onstart = () => {
      onStart?.()
      startLipSyncLoop(onLipSync)
    }
    utterance.onboundary = () => onLipSync?.(0.55 + Math.random() * 0.45)
    utterance.onend = finish
    utterance.onerror = finish

    activeUtterance = utterance

    const startSpeaking = () => window.speechSynthesis.speak(utterance)
    const voices = window.speechSynthesis.getVoices()
    if (!voices.length) {
      window.speechSynthesis.onvoiceschanged = () => {
        utterance.voice = pickVoice(gender, language)
        startSpeaking()
      }
    }
    startSpeaking()
  })
}
