const BACKEND_API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3001/api'

export interface VoiceTutorSettings {
  voiceGender: 'male' | 'female'
  language: string
  personality: string
  voiceRate: number
  voicePitch: number
}

export interface VoiceTutorSession {
  sessionId: string
  studentId: string
  startedAt: string
}

export interface VoiceTutorTurnRequest {
  sessionId: string
  transcript: string
  settings?: VoiceTutorSettings
}

export interface VoiceTutorTurnResponse {
  response: string
  voiceSettings?: {
    gender: 'male' | 'female'
    rate: number
    pitch: number
  }
  emotion?: string
  intent?: string
  mistakes?: string[]
}

export interface VoiceTutorNotebookEntry {
  id: string
  topic: string
  summary: string
  keyPoints: string[]
  createdAt: string
}

class VoiceTutorApiService {
  private getAuthHeaders(): HeadersInit {
    const token = localStorage.getItem('auth_token')
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    }
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }
    return headers
  }

  async getSettings(): Promise<VoiceTutorSettings | null> {
    try {
      const response = await fetch(`${BACKEND_API_URL}/voice-tutor/settings`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      })

      if (!response.ok) {
        if (response.status === 404) {
          return null
        }
        throw new Error(`Failed to fetch settings: ${response.statusText}`)
      }

      const data = await response.json()
      return data.success ? (data.data?.settings || data.data) : null
    } catch (error) {
      console.error('Error fetching voice tutor settings:', error)
      return null
    }
  }

  async updateSettings(settings: Partial<VoiceTutorSettings>): Promise<VoiceTutorSettings | null> {
    try {
      const response = await fetch(`${BACKEND_API_URL}/voice-tutor/settings`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(settings),
      })

      if (!response.ok) {
        throw new Error(`Failed to update settings: ${response.statusText}`)
      }

      const data = await response.json()
      return data.success ? (data.data?.settings || data.data) : null
    } catch (error) {
      console.error('Error updating voice tutor settings:', error)
      return null
    }
  }

  async startSession(): Promise<VoiceTutorSession | null> {
    try {
      const response = await fetch(`${BACKEND_API_URL}/voice-tutor/session/start`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({}),
      })

      if (!response.ok) {
        throw new Error(`Failed to start session: ${response.statusText}`)
      }

      const data = await response.json()
      return data.success ? data.data : null
    } catch (error) {
      console.error('Error starting voice tutor session:', error)
      return null
    }
  }

  async processTurn(request: VoiceTutorTurnRequest): Promise<VoiceTutorTurnResponse | null> {
    try {
      const response = await fetch(
        `${BACKEND_API_URL}/voice-tutor/session/${request.sessionId}/turn`,
        {
          method: 'POST',
          headers: this.getAuthHeaders(),
          body: JSON.stringify({
            sessionId: request.sessionId,
            transcript: request.transcript,
            settings: request.settings,
          }),
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `Failed to process turn: ${response.statusText}`)
      }

      const data = await response.json()
      return data.success ? data.data : null
    } catch (error) {
      console.error('Error processing voice tutor turn:', error)
      return null
    }
  }

  async endSession(sessionId: string): Promise<boolean> {
    try {
      const response = await fetch(`${BACKEND_API_URL}/voice-tutor/session/${sessionId}/end`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
      })

      if (!response.ok) {
        throw new Error(`Failed to end session: ${response.statusText}`)
      }

      return true
    } catch (error) {
      console.error('Error ending voice tutor session:', error)
      return false
    }
  }

  async getNotebook(): Promise<VoiceTutorNotebookEntry[] | null> {
    try {
      const response = await fetch(`${BACKEND_API_URL}/voice-tutor/notebook`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch notebook: ${response.statusText}`)
      }

      const data = await response.json()
      return data.success ? (data.data?.notebook || data.data) : null
    } catch (error) {
      console.error('Error fetching voice tutor notebook:', error)
      return null
    }
  }
}

let serviceInstance: VoiceTutorApiService | null = null

export function getVoiceTutorApiService(): VoiceTutorApiService {
  if (!serviceInstance) {
    serviceInstance = new VoiceTutorApiService()
  }
  return serviceInstance
}
