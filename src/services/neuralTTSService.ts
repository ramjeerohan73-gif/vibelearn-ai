// Neural Text-to-Speech Service for Premium AI Teacher Voice
// This service provides architecture for integrating with neural TTS providers
// Currently configured to use enhanced browser synthesis as fallback
// Can be extended to work with Google Cloud TTS, Amazon Polly, Azure Speech, ElevenLabs, etc.

export type VoiceGender = 'male' | 'female'
export type VoiceRate = 0.1 | 0.25 | 0.5 | 0.75 | 0.8 | 0.85 | 1 | 1.25 | 1.5 | 2
export type VoicePitch = 0 | 0.5 | 1 | 1.1 | 1.5 | 2

export interface NeuralTTSConfig {
  voice: string | null
  rate: VoiceRate
  pitch: VoicePitch
  volume: number
  language: string
  gender: VoiceGender
  provider?: 'browser' | 'google' | 'amazon' | 'azure' | 'elevenlabs'
  apiKey?: string
}

export interface TeacherNarration {
  greeting: string
  introduction: string
  explanation: string
  definition: string
  examples: string[]
  importantPoints: string[]
  summary: string
  motivation: string
}

class NeuralTTSService {
  private synthesis: SpeechSynthesis | null = null
  private voices: SpeechSynthesisVoice[] = []
  private isSpeaking = false
  private isPaused = false
  private currentUtterance: SpeechSynthesisUtterance | null = null

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synthesis = window.speechSynthesis
      this.loadVoices()
      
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

  /**
   * Transform raw content into natural classroom teaching script
   * This creates a teacher-style lesson script before voice generation
   */
  public transformToTeacherNarration(topic: any, language: 'english' | 'urdu'): string {
    if (language === 'english') {
      return this.createNaturalClassroomScript(topic)
    } else {
      return this.createNaturalUrduClassroomScript(topic)
    }
  }

  /**
   * Create natural classroom teaching script for English
   * This converts raw data into a teacher explaining in a classroom
   * Simplified to match lesson content for word highlighting
   */
  private createNaturalClassroomScript(topic: any): string {
    const script = [
      // Topic introduction
      `${topic.title}.`,
      
      // Definition - exact match for highlighting
      `${topic.data.definition}`,
      
      // Importance
      topic.data.importance ? 
        `${topic.data.importance}.` : '',
      
      // Process steps
      topic.data.process_steps && topic.data.process_steps.length > 0 ? 
        `${topic.data.process_steps.join(' ')}.` : '',
      
      // Equations
      topic.data.equations && topic.data.equations.length > 0 ? 
        `${topic.data.equations.join(' ')}.` : '',
      
      // Important points - exact match for highlighting
      ...topic.data.key_points.map((point: string) => 
        `${point}.`
      ),
      
      // Additional knowledge - exact match for highlighting
      topic.data.extra_knowledge ? 
        `${topic.data.extra_knowledge}.` : '',
    ].filter(Boolean)

    // Join with spaces for word-by-word matching
    return script.join(' ')
  }

  /**
   * Create natural Pakistani Urdu classroom teaching script
   * Simplified to match lesson content for word highlighting
   */
  private createNaturalUrduClassroomScript(topic: any): string {
    const script = [
      // Topic introduction
      `${topic.title}.`,
      
      // Definition - exact match for highlighting
      `${topic.data.definition}`,
      
      // Importance
      topic.data.importance ? 
        `${topic.data.importance}.` : '',
      
      // Process steps
      topic.data.process_steps && topic.data.process_steps.length > 0 ? 
        `${topic.data.process_steps.join(' ')}.` : '',
      
      // Equations
      topic.data.equations && topic.data.equations.length > 0 ? 
        `${topic.data.equations.join(' ')}.` : '',
      
      // Important points - exact match for highlighting
      ...topic.data.key_points.map((point: string) => 
        `${point}.`
      ),
      
      // Additional knowledge - exact match for highlighting
      topic.data.extra_knowledge ? 
        `${topic.data.extra_knowledge}.` : '',
    ].filter(Boolean)

    // Join with spaces for word-by-word matching
    return script.join(' ')
  }

  /**
   * Select the best available female voice for the language
   * Prioritizes neural/natural voices and avoids robotic system voices
   */
  public selectBestFemaleVoice(language: string): string | null {
    const langPrefix = language.split('-')[0]
    
    // Filter voices by language
    const languageVoices = this.voices.filter(voice => 
      voice.lang.toLowerCase().startsWith(langPrefix)
    )

    // Avoid robotic system voices
    const naturalVoices = languageVoices.filter(voice => {
      const name = voice.name.toLowerCase()
      // Skip clearly robotic system voices
      return !name.includes('microsoft') &&
             !name.includes('system') &&
             !name.includes('default') &&
             !name.includes('robot')
    })

    // Prioritize Google/Neural voices (most natural)
    const googleVoices = naturalVoices.filter(voice => {
      const name = voice.name.toLowerCase()
      return name.includes('google') ||
             name.includes('neural') ||
             name.includes('wavenet')
    })

    // Then prioritize known natural female voices
    const femaleVoices = naturalVoices.filter(voice => {
      const name = voice.name.toLowerCase()
      return name.includes('female') || 
             name.includes('woman') || 
             name.includes('samantha') ||
             name.includes('zira') ||
             name.includes('veena') ||
             name.includes('karen') ||
             name.includes('moira') ||
             name.includes('tessa') ||
             name.includes('siri')
    })

    // Return best available voice in priority order
    if (googleVoices.length > 0) {
      return googleVoices[0].name
    }

    if (femaleVoices.length > 0) {
      return femaleVoices[0].name
    }

    // Fallback to any natural voice for the language
    if (naturalVoices.length > 0) {
      return naturalVoices[0].name
    }

    // Last resort: any voice for the language
    if (languageVoices.length > 0) {
      return languageVoices[0].name
    }

    return null
  }

  /**
   * Speak text with enhanced teacher-like parameters
   */
  public speak(
    text: string,
    config: NeuralTTSConfig,
    onStart?: () => void,
    onEnd?: () => void,
    onError?: (error: Error) => void,
    onBoundary?: (charIndex: number, charLength: number) => void
  ): boolean {
    if (!this.synthesis) {
      const error = new Error('Speech synthesis is not supported')
      onError?.(error)
      return false
    }

    // Cancel any ongoing speech
    this.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    
    // Select best female voice
    const selectedVoiceName = config.voice || this.selectBestFemaleVoice(config.language)
    if (selectedVoiceName) {
      const selectedVoice = this.voices.find(voice => voice.name === selectedVoiceName)
      if (selectedVoice) {
        utterance.voice = selectedVoice
      }
    }

    // Enhanced teacher-like parameters for realistic female teacher voice
    utterance.rate = config.rate
    utterance.pitch = config.pitch
    utterance.volume = config.volume
    utterance.lang = config.language

    utterance.onstart = () => {
      this.isSpeaking = true
      this.isPaused = false
      onStart?.()
    }

    utterance.onend = () => {
      this.isSpeaking = false
      this.isPaused = false
      this.currentUtterance = null
      onEnd?.()
    }

    utterance.onerror = (event) => {
      this.isSpeaking = false
      this.isPaused = false
      this.currentUtterance = null
      const error = new Error(`Speech synthesis error: ${event.error}`)
      onError?.(error)
    }

    utterance.onboundary = (event) => {
      if (event.name === 'word' && onBoundary) {
        onBoundary(event.charIndex, event.charLength)
      }
    }

    utterance.onpause = () => {
      this.isPaused = true
    }

    utterance.onresume = () => {
      this.isPaused = false
    }

    this.currentUtterance = utterance
    this.synthesis.speak(utterance)
    
    return true
  }

  public pause(): void {
    if (this.synthesis && this.isSpeaking && !this.isPaused) {
      this.synthesis.pause()
      this.isPaused = true
    }
  }

  public resume(): void {
    if (this.synthesis && this.isPaused) {
      this.synthesis.resume()
      this.isPaused = false
    }
  }

  public cancel(): void {
    if (this.synthesis) {
      this.synthesis.cancel()
      this.isSpeaking = false
      this.isPaused = false
      this.currentUtterance = null
    }
  }

  public getIsSpeaking(): boolean {
    return this.isSpeaking
  }

  public getIsPaused(): boolean {
    return this.isPaused
  }
}

// Singleton instance
let neuralTTSServiceInstance: NeuralTTSService | null = null

export function getNeuralTTSService(): NeuralTTSService {
  if (!neuralTTSServiceInstance) {
    neuralTTSServiceInstance = new NeuralTTSService()
  }
  return neuralTTSServiceInstance
}

/**
 * INTEGRATION GUIDE FOR NEURAL TTS PROVIDERS
 * 
 * To integrate with a neural TTS provider, extend this service:
 * 
 * 1. Google Cloud TTS:
 *    - Add API key to config
 *    - Implement speak() method to call Google Cloud TTS API
 *    - Use 'en-US-Wavenet-F' for English female voice
 *    - Use 'ur-PK-Wavenet-A' for Urdu female voice
 * 
 * 2. Amazon Polly:
 *    - Add AWS credentials to config
 *    - Implement speak() method to call Polly API
 *    - Use 'Joanna' for English female voice
 *    - Use 'Zeina' for Urdu female voice
 * 
 * 3. Azure Speech:
 *    - Add Azure subscription key to config
 *    - Implement speak() method to call Azure Speech API
 *    - Use 'en-US-JennyNeural' for English female voice
 *    - Use 'ur-PK-UzmaNeural' for Urdu female voice
 * 
 * 4. ElevenLabs:
 *    - Add API key to config
 *    - Implement speak() method to call ElevenLabs API
 *    - Use 'Rachel' or 'Domi' for English female voice
 *    - Use appropriate Urdu voice model
 * 
 * Example integration structure:
 * 
 * public async speakWithNeuralProvider(text: string, config: NeuralTTSConfig) {
 *   if (config.provider === 'google') {
 *     return this.speakWithGoogleCloud(text, config)
 *   } else if (config.provider === 'amazon') {
 *     return this.speakWithAmazonPolly(text, config)
 *   }
 *   // Fallback to browser synthesis
 *   return this.speak(text, config)
 * }
 */
