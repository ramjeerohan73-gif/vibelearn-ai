export interface LiveCoachingMessage {
  id: string
  message: string
  type: 'positive' | 'negative' | 'neutral'
  timestamp: number
  duration: number // milliseconds to display
}

export interface SessionReplayEvent {
  timestamp: number // milliseconds from speech start
  eventType: 'eye_contact' | 'speaking_pace' | 'gesture' | 'filler_word' | 'posture' | 'confidence' | 'pause'
  value: string // Human-readable value (e.g., "42%", "168 WPM", "um")
  severity: 'positive' | 'negative' | 'neutral'
  category: 'body_language' | 'speech' | 'pronunciation'
}

export interface LiveMetrics {
  wpm: number
  eyeContactPercentage: number
  handsVisiblePercentage: number
  postureScore: number
  confidenceScore: number
  fillerWordCount: number
  speechDuration: number // seconds
}

export interface CoachingRule {
  id: string
  message: string
  type: 'positive' | 'negative' | 'neutral'
  condition: (metrics: LiveMetrics) => boolean
  cooldown: number // milliseconds
  minConfidence: number
  lastTriggered: number
  triggered: boolean
}

export class LiveCoachingEngine {
  private rules: CoachingRule[] = []
  private activeMessages: Map<string, LiveCoachingMessage> = new Map()
  private listeners: Set<(message: LiveCoachingMessage) => void> = new Set()
  private eventListeners: Set<(event: SessionReplayEvent) => void> = new Set()
  private updateInterval: number = 400 // 400ms update frequency
  private intervalId: number | null = null
  private currentMetrics: LiveMetrics = {
    wpm: 0,
    eyeContactPercentage: 0,
    handsVisiblePercentage: 0,
    postureScore: 0,
    confidenceScore: 0,
    fillerWordCount: 0,
    speechDuration: 0
  }
  private isRunning: boolean = false

  constructor() {
    this.initializeRules()
  }

  private initializeRules(): void {
    this.rules = [
      // Eye contact coaching
      {
        id: 'eye_contact_good',
        message: '✓ Good eye contact',
        type: 'positive',
        condition: (m) => m.eyeContactPercentage > 85,
        cooldown: 5000,
        minConfidence: 0.8,
        lastTriggered: 0,
        triggered: false
      },
      {
        id: 'eye_contact_improve',
        message: 'Maintain eye contact with audience',
        type: 'negative',
        condition: (m) => m.eyeContactPercentage < 60 && m.speechDuration > 5,
        cooldown: 8000,
        minConfidence: 0.7,
        lastTriggered: 0,
        triggered: false
      },

      // Speaking pace coaching
      {
        id: 'pace_slow',
        message: '✓ Great pacing',
        type: 'positive',
        condition: (m) => m.wpm >= 100 && m.wpm <= 140 && m.speechDuration > 10,
        cooldown: 6000,
        minConfidence: 0.8,
        lastTriggered: 0,
        triggered: false
      },
      {
        id: 'pace_fast',
        message: 'Slow down slightly',
        type: 'negative',
        condition: (m) => m.wpm > 150 && m.speechDuration > 5,
        cooldown: 7000,
        minConfidence: 0.7,
        lastTriggered: 0,
        triggered: false
      },
      {
        id: 'pace_slow',
        message: 'Speak a little faster',
        type: 'negative',
        condition: (m) => m.wpm < 80 && m.wpm > 0 && m.speechDuration > 10,
        cooldown: 7000,
        minConfidence: 0.7,
        lastTriggered: 0,
        triggered: false
      },

      // Hand visibility coaching
      {
        id: 'hands_visible_good',
        message: '✓ Hands visible',
        type: 'positive',
        condition: (m) => m.handsVisiblePercentage > 80,
        cooldown: 5000,
        minConfidence: 0.8,
        lastTriggered: 0,
        triggered: false
      },
      {
        id: 'hands_visible_improve',
        message: 'Keep both hands visible',
        type: 'negative',
        condition: (m) => m.handsVisiblePercentage < 50 && m.speechDuration > 5,
        cooldown: 8000,
        minConfidence: 0.7,
        lastTriggered: 0,
        triggered: false
      },

      // Posture coaching
      {
        id: 'posture_good',
        message: '✓ Excellent posture',
        type: 'positive',
        condition: (m) => m.postureScore > 85,
        cooldown: 6000,
        minConfidence: 0.8,
        lastTriggered: 0,
        triggered: false
      },
      {
        id: 'posture_improve',
        message: 'Stand straight',
        type: 'negative',
        condition: (m) => m.postureScore < 60 && m.speechDuration > 5,
        cooldown: 8000,
        minConfidence: 0.7,
        lastTriggered: 0,
        triggered: false
      },

      // Confidence coaching
      {
        id: 'confidence_good',
        message: '✓ Confident delivery',
        type: 'positive',
        condition: (m) => m.confidenceScore > 80 && m.speechDuration > 10,
        cooldown: 6000,
        minConfidence: 0.8,
        lastTriggered: 0,
        triggered: false
      },

      // Filler words coaching
      {
        id: 'filler_good',
        message: '✓ Clear speech',
        type: 'positive',
        condition: (m) => m.fillerWordCount === 0 && m.speechDuration > 15,
        cooldown: 8000,
        minConfidence: 0.8,
        lastTriggered: 0,
        triggered: false
      },
      {
        id: 'filler_improve',
        message: 'Reduce filler words',
        type: 'negative',
        condition: (m) => m.fillerWordCount > 3 && m.speechDuration > 10,
        cooldown: 10000,
        minConfidence: 0.7,
        lastTriggered: 0,
        triggered: false
      }
    ]
  }

  start(): void {
    if (this.isRunning) return
    this.isRunning = true
    this.intervalId = window.setInterval(() => {
      this.evaluateRules()
      this.cleanupExpiredMessages()
    }, this.updateInterval)
  }

  stop(): void {
    if (!this.isRunning) return
    this.isRunning = false
    if (this.intervalId !== null) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
    this.activeMessages.clear()
    this.listeners.clear()
    this.eventListeners.clear()
    this.resetRules()
  }

  updateMetrics(metrics: LiveMetrics): void {
    this.currentMetrics = { ...metrics }
  }

  private evaluateRules(): void {
    const now = Date.now()

    for (const rule of this.rules) {
      // Check cooldown
      if (now - rule.lastTriggered < rule.cooldown) {
        continue
      }

      // Check if condition is met
      const conditionMet = rule.condition(this.currentMetrics)

      // If condition changed from false to true, trigger message
      if (conditionMet && !rule.triggered) {
        this.triggerMessage(rule)
        rule.triggered = true
        rule.lastTriggered = now
      } else if (!conditionMet && rule.triggered) {
        // Reset triggered state when condition is no longer met
        rule.triggered = false
      }
    }
  }

  private triggerMessage(rule: CoachingRule): void {
    const message: LiveCoachingMessage = {
      id: `${rule.id}-${Date.now()}`,
      message: rule.message,
      type: rule.type,
      timestamp: Date.now(),
      duration: 3000 // Display for 3 seconds
    }

    this.activeMessages.set(message.id, message)
    this.notifyListeners(message)
    
    // Also emit as session replay event
    this.notifyEventListeners({
      timestamp: Date.now(),
      eventType: this.mapRuleToEventType(rule.id),
      value: this.extractValueFromMessage(rule.message),
      severity: rule.type,
      category: this.mapRuleToCategory(rule.id)
    })
  }
  
  private mapRuleToEventType(ruleId: string): SessionReplayEvent['eventType'] {
    if (ruleId.includes('eye_contact')) return 'eye_contact'
    if (ruleId.includes('pace')) return 'speaking_pace'
    if (ruleId.includes('hands')) return 'gesture'
    if (ruleId.includes('filler')) return 'filler_word'
    if (ruleId.includes('posture')) return 'posture'
    if (ruleId.includes('confidence')) return 'confidence'
    return 'gesture' // default
  }
  
  private mapRuleToCategory(ruleId: string): SessionReplayEvent['category'] {
    if (ruleId.includes('pace') || ruleId.includes('filler')) return 'speech'
    return 'body_language'
  }
  
  private extractValueFromMessage(message: string): string {
    // Extract numeric values from message if present
    const match = message.match(/\d+/)
    if (match) {
      if (message.includes('%')) return `${match[0]}%`
      if (message.includes('WPM')) return `${match[0]} WPM`
    }
    return message.replace('✓ ', '').trim()
  }

  private cleanupExpiredMessages(): void {
    const now = Date.now()
    for (const [id, message] of this.activeMessages) {
      if (now - message.timestamp > message.duration) {
        this.activeMessages.delete(id)
      }
    }
  }

  private resetRules(): void {
    for (const rule of this.rules) {
      rule.triggered = false
      rule.lastTriggered = 0
    }
  }

  subscribe(listener: (message: LiveCoachingMessage) => void): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  subscribeToEvents(listener: (event: SessionReplayEvent) => void): () => void {
    this.eventListeners.add(listener)
    return () => {
      this.eventListeners.delete(listener)
    }
  }

  private notifyListeners(message: LiveCoachingMessage): void {
    for (const listener of this.listeners) {
      listener(message)
    }
  }
  
  private notifyEventListeners(event: SessionReplayEvent): void {
    for (const listener of this.eventListeners) {
      listener(event)
    }
  }

  getActiveMessages(): LiveCoachingMessage[] {
    return Array.from(this.activeMessages.values())
  }

  getCurrentMetrics(): LiveMetrics {
    return { ...this.currentMetrics }
  }
}

// Singleton instance
let liveCoachingInstance: LiveCoachingEngine | null = null

export function getLiveCoachingEngine(): LiveCoachingEngine {
  if (!liveCoachingInstance) {
    liveCoachingInstance = new LiveCoachingEngine()
  }
  return liveCoachingInstance
}

export function cleanupLiveCoachingEngine(): void {
  if (liveCoachingInstance) {
    liveCoachingInstance.stop()
    liveCoachingInstance = null
  }
}
