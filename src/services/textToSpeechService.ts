export type VoiceGender = 'male' | 'female'
export type VoiceRate = 0.1 | 0.25 | 0.5 | 0.75 | 1 | 1.25 | 1.5 | 2
export type VoicePitch = 0 | 0.5 | 1 | 1.5 | 2

export interface TextToSpeechConfig {
  voice: string | null
  rate: VoiceRate
  pitch: VoicePitch
  volume: number
  language: string
  gender: VoiceGender
}

export interface VoiceProfile {
  name: string
  lang: string
  gender: VoiceGender
  voiceURI: string
}

class TextToSpeechService {
  private synthesis: SpeechSynthesis | null = null
  private voices: SpeechSynthesisVoice[] = []
  private isSpeaking = false
  private isPaused = false
  private listeners: Set<() => void> = new Set()
  private errorListeners: Set<(error: Error) => void> = new Set()

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synthesis = window.speechSynthesis
      this.loadVoices()
      
      // Some browsers load voices asynchronously
      if (this.synthesis.onvoiceschanged !== undefined) {
        this.synthesis.onvoiceschanged = () => this.loadVoices()
      }
    }
  }

  private loadVoices(): void {
    if (this.synthesis) {
      this.voices = this.synthesis.getVoices()
    }
  }

  public getVoices(): SpeechSynthesisVoice[] {
    return this.voices
  }

  public getVoicesByLanguage(language: string): SpeechSynthesisVoice[] {
    const langPrefix = language.split('-')[0]
    return this.voices.filter(voice => 
      voice.lang.startsWith(langPrefix) || voice.lang === language
    )
  }

  public selectVoiceByLanguageAndGender(language: string, gender: VoiceGender): string | null {
    // Filter voices by language and gender
    const matchingVoices = this.voices.filter(voice => {
      const voiceLang = voice.lang.toLowerCase()
      const targetLang = language.toLowerCase()
      return voiceLang.startsWith(targetLang.split('-')[0]) && 
             voice.name.toLowerCase().includes(gender)
    })

    // Prefer high-quality neural voices if available
    const neuralVoices = matchingVoices.filter(voice => 
      voice.name.toLowerCase().includes('neural') ||
      voice.name.toLowerCase().includes('natural') ||
      voice.name.toLowerCase().includes('premium') ||
      voice.name.toLowerCase().includes('enhanced')
    )

    if (neuralVoices.length > 0) {
      return neuralVoices[0].name
    }

    // Fallback to any matching voice
    if (matchingVoices.length > 0) {
      return matchingVoices[0].name
    }

    // Final fallback to any voice in the target language
    const langVoices = this.voices.filter(voice => 
      voice.lang.toLowerCase().startsWith(language.split('-')[0])
    )

    return langVoices.length > 0 ? langVoices[0].name : null
  }

  public getVoicesByGender(language: string, gender: VoiceGender): SpeechSynthesisVoice[] {
    const languageVoices = this.getVoicesByLanguage(language)
    
    // Browser doesn't provide gender info, so we use heuristics
    // This is a simplified approach - in production, you'd want a more sophisticated system
    return languageVoices.filter(voice => {
      const voiceName = voice.name.toLowerCase()
      
      if (gender === 'female') {
        return voiceName.includes('female') || 
               voiceName.includes('woman') || 
               voiceName.includes('zira') ||
               voiceName.includes('samantha') ||
               voiceName.includes('karen') ||
               voiceName.includes('moira') ||
               voiceName.includes('tessa') ||
               voiceName.includes('veena') ||
               voiceName.includes('google us english')
      } else {
        return voiceName.includes('male') || 
               voiceName.includes('man') || 
               voiceName.includes('david') ||
               voiceName.includes('daniel') ||
               voiceName.includes('mark') ||
               voiceName.includes('richard') ||
               voiceName.includes('google uk english male')
      }
    })
  }

  public getBestVoice(language: string, gender: VoiceGender): SpeechSynthesisVoice | null {
    const genderVoices = this.getVoicesByGender(language, gender)
    
    if (genderVoices.length > 0) {
      // Prefer voices that match the exact language
      const exactMatch = genderVoices.find(voice => voice.lang === language)
      if (exactMatch) return exactMatch
      
      // Otherwise, return the first gender-matched voice
      return genderVoices[0]
    }

    // Fallback to any voice in the language
    const languageVoices = this.getVoicesByLanguage(language)
    if (languageVoices.length > 0) {
      return languageVoices[0]
    }

    // Final fallback to any voice
    return this.voices[0] || null
  }

  public speak(
    text: string,
    config: TextToSpeechConfig,
    onStart?: () => void,
    onEnd?: () => void
  ): boolean {
    if (!this.synthesis) {
      console.error('Speech synthesis is not supported')
      return false
    }

    // Cancel any ongoing speech
    this.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    // Set voice
    if (config.voice) {
      const selectedVoice = this.voices.find(voice => voice.voiceURI === config.voice)
      if (selectedVoice) {
        utterance.voice = selectedVoice
      } else {
        const bestVoice = this.getBestVoice(config.language, config.gender)
        if (bestVoice) {
          utterance.voice = bestVoice
        }
      }
    } else {
      const bestVoice = this.getBestVoice(config.language, config.gender)
      if (bestVoice) {
        utterance.voice = bestVoice
      }
    }

    // Set parameters
    utterance.rate = config.rate
    utterance.pitch = config.pitch
    utterance.volume = config.volume
    utterance.lang = config.language

    utterance.onstart = () => {
      this.isSpeaking = true
      this.isPaused = false
      onStart?.()
      this.listeners.forEach(listener => listener())
    }

    utterance.onend = () => {
      this.isSpeaking = false
      this.isPaused = false
      onEnd?.()
      this.listeners.forEach(listener => listener())
    }

    utterance.onerror = (event) => {
      this.isSpeaking = false
      this.isPaused = false
      const error = new Error(event.error || 'Speech synthesis error')
      this.errorListeners.forEach(listener => listener(error))
    }

    utterance.onpause = () => {
      this.isPaused = true
    }

    utterance.onresume = () => {
      this.isPaused = false
    }

    this.synthesis.speak(utterance)
    return true
  }

  public pause(): void {
    if (this.synthesis && this.isSpeaking && !this.isPaused) {
      this.synthesis.pause()
    }
  }

  public resume(): void {
    if (this.synthesis && this.isSpeaking && this.isPaused) {
      this.synthesis.resume()
    }
  }

  public cancel(): void {
    if (this.synthesis) {
      this.synthesis.cancel()
      this.isSpeaking = false
      this.isPaused = false
    }
  }

  public isCurrentlySpeaking(): boolean {
    return this.isSpeaking
  }

  public isCurrentlyPaused(): boolean {
    return this.isPaused
  }

  public onSpeakingStateChange(callback: () => void): () => void {
    this.listeners.add(callback)
    return () => this.listeners.delete(callback)
  }

  public onError(callback: (error: Error) => void): () => void {
    this.errorListeners.add(callback)
    return () => this.errorListeners.delete(callback)
  }

  public dispose(): void {
    this.cancel()
    this.listeners.clear()
    this.errorListeners.clear()
    this.synthesis = null
  }
}

let serviceInstance: TextToSpeechService | null = null

export function getTextToSpeechService(): TextToSpeechService {
  if (!serviceInstance) {
    serviceInstance = new TextToSpeechService()
  }
  return serviceInstance
}

export function disposeTextToSpeechService(): void {
  if (serviceInstance) {
    serviceInstance.dispose()
    serviceInstance = null
  }
}
