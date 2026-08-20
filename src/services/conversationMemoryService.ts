export interface ConversationMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  language: string
  sessionId: string
}

export interface ConversationSession {
  id: string
  studentId: string
  startTime: number
  endTime?: number
  messages: ConversationMessage[]
  language: string
  mode: 'friend' | 'teacher' | 'professor' | 'brother'
  avatarGender?: 'male' | 'female' | null
}

class ConversationMemoryService {
  private storageKey = 'vibelearn_conversation_memory'
  private sessions: Map<string, ConversationSession> = new Map()

  constructor() {
    this.loadFromStorage()
  }

  private loadFromStorage(): void {
    try {
      const stored = localStorage.getItem(this.storageKey)
      if (stored) {
        const data = JSON.parse(stored)
        this.sessions = new Map(Object.entries(data))
      }
    } catch (error) {
      console.error('Failed to load conversation memory:', error)
    }
  }

  private saveToStorage(): void {
    try {
      const data = Object.fromEntries(this.sessions)
      localStorage.setItem(this.storageKey, JSON.stringify(data))
    } catch (error) {
      console.error('Failed to save conversation memory:', error)
    }
  }

  public createSession(
    studentId: string,
    language: string,
    mode: 'friend' | 'teacher' | 'professor' | 'brother',
    avatarGender?: 'male' | 'female' | null
  ): string {
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    const session: ConversationSession = {
      id: sessionId,
      studentId,
      startTime: Date.now(),
      messages: [],
      language,
      mode,
      avatarGender,
    }
    
    this.sessions.set(sessionId, session)
    this.saveToStorage()
    
    return sessionId
  }

  public addMessage(
    sessionId: string,
    role: 'user' | 'assistant',
    content: string,
    language: string
  ): void {
    const session = this.sessions.get(sessionId)
    if (!session) {
      console.error('Session not found:', sessionId)
      return
    }

    const message: ConversationMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      role,
      content,
      timestamp: Date.now(),
      language,
      sessionId,
    }

    session.messages.push(message)
    this.saveToStorage()
  }

  public endSession(sessionId: string): void {
    const session = this.sessions.get(sessionId)
    if (session) {
      session.endTime = Date.now()
      this.saveToStorage()
    }
  }

  public getSession(sessionId: string): ConversationSession | undefined {
    return this.sessions.get(sessionId)
  }

  public getStudentSessions(studentId: string): ConversationSession[] {
    return Array.from(this.sessions.values())
      .filter(session => session.studentId === studentId)
      .sort((a, b) => b.startTime - a.startTime)
  }

  public searchConversations(
    studentId: string,
    query: string,
    language?: string
  ): ConversationMessage[] {
    const sessions = this.getStudentSessions(studentId)
    const queryLower = query.toLowerCase()
    
    const messages: ConversationMessage[] = []
    
    for (const session of sessions) {
      if (language && session.language !== language) continue
      
      for (const message of session.messages) {
        if (message.content.toLowerCase().includes(queryLower)) {
          messages.push(message)
        }
      }
    }
    
    return messages.sort((a, b) => b.timestamp - a.timestamp)
  }

  public getRecentContext(
    studentId: string,
    language: string,
    limit: number = 10
  ): ConversationMessage[] {
    const sessions = this.getStudentSessions(studentId)
    const allMessages: ConversationMessage[] = []
    
    for (const session of sessions) {
      if (session.language === language) {
        allMessages.push(...session.messages)
      }
    }
    
    return allMessages
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit)
  }

  public findSimilarQuestion(
    studentId: string,
    question: string,
    language: string,
    threshold: number = 0.6
  ): ConversationMessage | null {
    const recentMessages = this.getRecentContext(studentId, language, 50)
    const questionLower = question.toLowerCase()
    const questionWords = questionLower.split(/\s+/).filter(w => w.length > 2)
    
    for (const message of recentMessages) {
      if (message.role !== 'user') continue
      
      const messageLower = message.content.toLowerCase()
      const messageWords = messageLower.split(/\s+/).filter(w => w.length > 2)
      
      // Calculate similarity based on word overlap
      const intersection = questionWords.filter(word => messageWords.includes(word))
      const union = new Set([...questionWords, ...messageWords])
      const similarity = intersection.length / union.size
      
      if (similarity >= threshold) {
        // Find the assistant's response to this question
        const session = this.sessions.get(message.sessionId)
        if (session) {
          const messageIndex = session.messages.findIndex(m => m.id === message.id)
          if (messageIndex >= 0 && messageIndex < session.messages.length - 1) {
            const response = session.messages[messageIndex + 1]
            if (response.role === 'assistant') {
              return response
            }
          }
        }
      }
    }
    
    return null
  }

  public deleteSession(sessionId: string): void {
    this.sessions.delete(sessionId)
    this.saveToStorage()
  }

  public deleteOldSessions(daysOld: number = 30): void {
    const cutoffTime = Date.now() - (daysOld * 24 * 60 * 60 * 1000)
    
    for (const [sessionId, session] of this.sessions.entries()) {
      if (session.startTime < cutoffTime) {
        this.sessions.delete(sessionId)
      }
    }
    
    this.saveToStorage()
  }

  public clearAll(): void {
    this.sessions.clear()
    this.saveToStorage()
  }

  public getStats(studentId: string) {
    const sessions = this.getStudentSessions(studentId)
    
    return {
      totalSessions: sessions.length,
      totalMessages: sessions.reduce((sum, s) => sum + s.messages.length, 0),
      totalDuration: sessions.reduce((sum, s) => {
        const duration = (s.endTime || Date.now()) - s.startTime
        return sum + duration
      }, 0),
      languages: [...new Set(sessions.map(s => s.language))],
      modes: [...new Set(sessions.map(s => s.mode))],
    }
  }
}

let serviceInstance: ConversationMemoryService | null = null

export function getConversationMemoryService(): ConversationMemoryService {
  if (!serviceInstance) {
    serviceInstance = new ConversationMemoryService()
  }
  return serviceInstance
}

export function disposeConversationMemoryService(): void {
  if (serviceInstance) {
    serviceInstance.clearAll()
    serviceInstance = null
  }
}
