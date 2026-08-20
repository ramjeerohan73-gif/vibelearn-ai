import { getLocalAiSettings, loadAiSettings, saveAiSettings, type SyncedAiSettings } from './settingsSyncService'

export type TutorMode = 'friend' | 'teacher' | 'professor' | 'brother'

export interface TutorSettings {
  mode: TutorMode
  language: string
  voiceSpeed: 'slow' | 'normal' | 'fast'
  voiceStyle: 'friendly' | 'professional' | 'energetic' | 'calm'
  avatarGender: 'male' | 'female' | null
  avatarName: string
  theme: string
}

const DEFAULT_SETTINGS: TutorSettings = {
  mode: 'teacher',
  language: 'en-US',
  voiceSpeed: 'normal',
  voiceStyle: 'friendly',
  avatarGender: null,
  avatarName: 'AI Tutor',
  theme: 'default',
}

class SettingsIntegrationService {
  private settings: TutorSettings = DEFAULT_SETTINGS
  private listeners: Set<(settings: TutorSettings) => void> = new Set()

  constructor() {
    // Load settings synchronously from local storage first
    this.loadLocalSettings()
    // Then load from backend asynchronously
    void this.loadFromBackend()
  }

  private loadLocalSettings(): void {
    try {
      const aiSettings = getLocalAiSettings()
      
      this.settings = {
        mode: this.mapPersonalityToMode(aiSettings.personality),
        language: this.mapLanguage(aiSettings.language),
        voiceSpeed: aiSettings.voiceSpeed,
        voiceStyle: aiSettings.voiceStyle,
        avatarGender: null,
        avatarName: 'AI Tutor',
        theme: 'default',
      }
    } catch (error) {
      console.error('Failed to load local settings:', error)
      this.settings = DEFAULT_SETTINGS
    }
  }

  private async loadFromBackend(): Promise<void> {
    try {
      const aiSettings = await loadAiSettings(null)
      
      this.settings = {
        mode: this.mapPersonalityToMode(aiSettings.personality),
        language: this.mapLanguage(aiSettings.language),
        voiceSpeed: aiSettings.voiceSpeed,
        voiceStyle: aiSettings.voiceStyle,
        avatarGender: null,
        avatarName: 'AI Tutor',
        theme: 'default',
      }
      this.notifyListeners()
    } catch (error) {
      console.error('Failed to load settings from backend:', error)
      // Keep local settings if backend load fails
    }
  }

  private mapPersonalityToMode(personality: string): TutorMode {
    const mapping: Record<string, TutorMode> = {
      'teacher': 'teacher',
      'friend': 'friend',
      'mentor': 'brother',
    }
    return mapping[personality] || 'teacher'
  }

  private mapLanguage(language: string): string {
    const mapping: Record<string, string> = {
      'auto': 'en-US',
      'english': 'en-US',
      'urdu': 'ur-PK',
      'hindi': 'hi-IN',
    }
    return mapping[language] || 'en-US'
  }

  private mapModeToPersonality(mode: TutorMode): 'teacher' | 'friend' | 'mentor' {
    const mapping: Record<TutorMode, 'teacher' | 'friend' | 'mentor'> = {
      'teacher': 'teacher',
      'friend': 'friend',
      'professor': 'teacher',
      'brother': 'mentor',
    }
    return mapping[mode]
  }

  public getSettings(): TutorSettings {
    return { ...this.settings }
  }

  public updateSettings(updates: Partial<TutorSettings>): void {
    this.settings = { ...this.settings, ...updates }
    this.saveToBackend()
    this.notifyListeners()
  }

  private async saveToBackend(): Promise<void> {
    try {
      const aiSettings: SyncedAiSettings = {
        language: this.settings.language === 'en-US' ? 'english' : 'auto',
        personality: this.mapModeToPersonality(this.settings.mode),
        voiceSpeed: this.settings.voiceSpeed,
        voiceStyle: this.settings.voiceStyle,
        difficulty: 'Beginner',
        explanationStyle: 'Step-by-Step',
      }
      
      await saveAiSettings(null, aiSettings)
    } catch (error) {
      console.error('Failed to save settings to backend:', error)
    }
  }

  public onSettingsChange(callback: (settings: TutorSettings) => void): () => void {
    this.listeners.add(callback)
    callback(this.settings)
    return () => this.listeners.delete(callback)
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.settings))
  }

  public getModePrompt(mode: TutorMode): string {
    const prompts: Record<TutorMode, string> = {
      friend: 'You are a friendly, casual AI tutor. Use informal language, be encouraging, and make learning fun. Use emojis occasionally.',
      teacher: 'You are a professional teacher. Be clear, structured, and educational. Use examples and explain concepts step by step.',
      professor: 'You are a university professor. Be formal, academic, and thorough. Provide deep insights and advanced explanations.',
      brother: 'You are like an older brother/sister. Be supportive, practical, and relatable. Give real-world advice and keep it simple.',
    }
    return prompts[mode]
  }

  public getVoiceProfile(mode: TutorMode, gender: 'male' | 'female' | null): {
    pitch: number
    rate: number
    style: string
  } {
    const baseProfile = {
      pitch: 1,
      rate: 1,
      style: 'friendly',
    }

    const modeAdjustments: Record<TutorMode, Partial<typeof baseProfile>> = {
      friend: { pitch: 1.1, rate: 1.1, style: 'friendly' },
      teacher: { pitch: 1.0, rate: 1.0, style: 'professional' },
      professor: { pitch: 0.9, rate: 0.9, style: 'professional' },
      brother: { pitch: 1.05, rate: 1.05, style: 'friendly' },
    }

    const genderAdjustments = gender === 'female' 
      ? { pitch: 1.1 } 
      : gender === 'male' 
        ? { pitch: 0.9 }
        : {}

    return {
      ...baseProfile,
      ...modeAdjustments[mode],
      ...genderAdjustments,
    }
  }

  public dispose(): void {
    this.listeners.clear()
  }
}

let serviceInstance: SettingsIntegrationService | null = null

export function getSettingsIntegrationService(): SettingsIntegrationService {
  if (!serviceInstance) {
    serviceInstance = new SettingsIntegrationService()
  }
  return serviceInstance
}

export function disposeSettingsIntegrationService(): void {
  if (serviceInstance) {
    serviceInstance.dispose()
    serviceInstance = null
  }
}
