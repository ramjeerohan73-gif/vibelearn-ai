export type AvatarGender = 'male' | 'female'
export type AvatarMode = 'friend' | 'formal' | 'teacher' | 'mentor'
export type AvatarLanguageMode = 'auto' | 'english' | 'urdu' | 'hindi'

export interface AvatarSettings {
  mode: AvatarMode
  language: AvatarLanguageMode
  voiceSpeed?: 'slow' | 'normal' | 'fast'
  voiceStyle?: 'friendly' | 'professional' | 'energetic' | 'calm'
}

export interface KnowledgeEntry {
  id: string
  question: string
  answer: string
  tags: string[]
}

export interface CachedResponse {
  question: string
  answer: string
  createdAt: number
}

export interface AvatarAiResponse {
  answer: string
  source: 'dataset' | 'cache' | 'api'
  latencyMs: number
}

export type AvatarAnimState = 'idle' | 'listening' | 'thinking' | 'speaking'
