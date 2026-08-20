export interface SpeechAnalysisData {
  // Basic metrics
  duration: number // seconds
  wordCount: number
  wpm: number // words per minute
  pauses: number
  longestPause: number // seconds
  averagePause: number // seconds
  fillerWords: number
  fillerWordList: string[] // actual filler words detected
  fillerFrequency: number // filler words per minute
  
  // Transcript
  transcript: string // complete transcript
  
  // Performance metrics (0-100)
  confidence: number
  pronunciation: number
  speakingSpeed: number
  
  // Body language metrics (from pose detection)
  handMovement: number
  bodyPosture: number
  eyeContact: number
  facialExpression: number
  
  // Raw body language measurements
  rawBodyLanguage: {
    gestureCount: number
    gestureSymmetry: number
    handsVisiblePercentage: number
    shoulderAlignment: number
    bodyTilt: number
    pacing: boolean
    unstablePosture: boolean
    audienceFocusPercentage: number
  }
  
  // Raw pronunciation measurements
  rawPronunciation: {
    recognitionConfidence: number
    recognitionFailures: number
    unknownWordRatio: number
    pronunciationScore: number
  }
  
  // Overall
  audienceEngagement: number
  overallPerformance: number
  
  // Timeline
  timeline: SpeechTimelineEvent[]
  bodyLanguageTimeline: Array<{ timestamp: number; confidence: number; eyeContact: number; posture: number; handMovement: number }>
  confidenceHistory: Array<{ timestamp: number; confidence: number }>
  sessionReplayEvents: SessionReplayEvent[]
  
  // Structured coaching feedback
  strengths: string[]
  areasForImprovement: string[]
  actionPlan: string[]
  performanceTimeline: {
    phase: string
    confidence: number
    eyeContact: number
    handMovement: number
    posture: number
  }[]
  
  // Feedback
  feedback: string[]
  suggestions: string[]
  
  // Score breakdown
  scoreBreakdown: ScoreBreakdownItem[]
  overallGrade: 'A' | 'B' | 'C' | 'D' | 'F'
}

export interface SpeechTimelineEvent {
  timestamp: number
  type: 'introduction' | 'main_content' | 'examples' | 'conclusion' | 'pause' | 'filler'
  description: string
}

export interface SessionReplayEvent {
  timestamp: number // milliseconds from speech start
  eventType: 'eye_contact' | 'speaking_pace' | 'gesture' | 'filler_word' | 'posture' | 'confidence' | 'pause'
  value: string // Human-readable value (e.g., "42%", "168 WPM", "um")
  severity: 'positive' | 'negative' | 'neutral'
  category: 'body_language' | 'speech' | 'pronunciation'
}

export interface ScoreBreakdownItem {
  metric: string
  rawValue: number
  weight: number // percentage (e.g., 15 for 15%)
  weightedScore: number // rawValue * weight / 100
  deductions: Array<{ reason: string; amount: number }>
  finalScore: number
}

export interface OverallScoreResult {
  overallScore: number
  grade: 'A' | 'B' | 'C' | 'D' | 'F'
  scoreBreakdown: ScoreBreakdownItem[]
}

export interface RealtimeMetrics {
  currentWpm: number
  currentVolume: number
  currentConfidence: number
  isPaused: boolean
  fillerWordDetected: boolean
}

class SpeechAnalysisService {
  private startTime: number | null = null
  private endTime: number | null = null
  private transcript: string[] = []
  private fullTranscript: string = ''
  private lastSpeechTime: number | null = null
  private pauseStart: number | null = null
  private pauses: Array<{ startTime: number; endTime: number; duration: number }> = []
  private fillerWords: Set<string> = new Set()
  private fillerWordInstances: string[] = []
  private timeline: SpeechTimelineEvent[] = []
  private bodyLanguageTimeline: Array<{ timestamp: number; confidence: number; eyeContact: number; posture: number; handMovement: number }> = []
  private confidenceHistory: Array<{ timestamp: number; confidence: number }> = []
  private rawBodyLanguageMetrics: any = null
  private rawPronunciationMetrics: any = null
  private sessionReplayEvents: SessionReplayEvent[] = []
  private poseMetrics: {
    handMovement: number[]
    bodyPosture: number[]
    eyeContact: number[]
    facialExpression: number[]
  } = {
    handMovement: [],
    bodyPosture: [],
    eyeContact: [],
    facialExpression: []
  }
  
  private readonly fillerWordPatterns = [
    'um', 'umm', 'uh', 'ah', 'like', 'you know', 'basically', 'actually', 
    'literally', 'so', 'well', 'kind of', 'sort of'
  ]
  
  private readonly PAUSE_THRESHOLD_MS = 800
  private isRecording = false
  
  startRecording(): void {
    this.startTime = Date.now()
    this.endTime = null
    this.transcript = []
    this.fullTranscript = ''
    this.lastSpeechTime = Date.now()
    this.pauseStart = null
    this.pauses = []
    this.fillerWords.clear()
    this.fillerWordInstances = []
    this.timeline = []
    this.bodyLanguageTimeline = []
    this.confidenceHistory = []
    this.rawBodyLanguageMetrics = null
    this.rawPronunciationMetrics = null
    this.sessionReplayEvents = []
    this.poseMetrics = {
      handMovement: [],
      bodyPosture: [],
      eyeContact: [],
      facialExpression: []
    }
    this.isRecording = true
    this.addTimelineEvent('introduction', 'Speech started')
  }
  
  stopRecording(): void {
    if (this.startTime) {
      this.endTime = Date.now()
      this.isRecording = false
      this.addTimelineEvent('conclusion', 'Speech ended')
    }
  }
  
  addTranscript(text: string): void {
    if (!this.isRecording) return
    
    const now = Date.now()
    
    // Detect pause before this speech
    if (this.lastSpeechTime && (now - this.lastSpeechTime) > this.PAUSE_THRESHOLD_MS) {
      const pauseDuration = (now - this.lastSpeechTime) / 1000 // convert to seconds
      this.pauses.push({
        startTime: this.lastSpeechTime,
        endTime: now,
        duration: pauseDuration
      })
      this.addTimelineEvent('pause', `Pause detected: ${pauseDuration.toFixed(2)}s`)
      
      // Add session replay event for long pauses
      if (pauseDuration > 2) {
        this.addSessionReplayEvent({
          eventType: 'pause',
          value: `${pauseDuration.toFixed(1)}s`,
          severity: 'neutral',
          category: 'speech'
        })
      }
    }
    
    // Update last speech time
    this.lastSpeechTime = now
    
    // Add to transcript
    this.transcript.push(text)
    this.fullTranscript += (this.fullTranscript ? ' ' : '') + text
    
    // Detect filler words
    const lowerText = text.toLowerCase()
    this.fillerWordPatterns.forEach(pattern => {
      if (lowerText.includes(pattern)) {
        this.fillerWords.add(pattern)
        this.fillerWordInstances.push(pattern)
        this.addTimelineEvent('filler', `Filler word detected: "${pattern}"`)
        
        // Add session replay event for filler word
        this.addSessionReplayEvent({
          eventType: 'filler_word',
          value: pattern,
          severity: 'negative',
          category: 'speech'
        })
      }
    })
  }
  
  
  addPoseMetrics(metrics: {
    handMovement?: number
    bodyPosture?: number
    eyeContact?: number
    facialExpression?: number
  }): void {
    if (!this.isRecording) return
    
    if (metrics.handMovement !== undefined) {
      this.poseMetrics.handMovement.push(metrics.handMovement)
    }
    if (metrics.bodyPosture !== undefined) {
      this.poseMetrics.bodyPosture.push(metrics.bodyPosture)
    }
    if (metrics.eyeContact !== undefined) {
      this.poseMetrics.eyeContact.push(metrics.eyeContact)
    }
    if (metrics.facialExpression !== undefined) {
      this.poseMetrics.facialExpression.push(metrics.facialExpression)
    }
  }
  
  setBodyLanguageTimeline(timeline: Array<{ timestamp: number; confidence: number; eyeContact: number; posture: number; handMovement: number }>): void {
    this.bodyLanguageTimeline = timeline
  }
  
  setConfidenceHistory(history: Array<{ timestamp: number; confidence: number }>): void {
    this.confidenceHistory = history
  }
  
  setRawBodyLanguageMetrics(metrics: any): void {
    this.rawBodyLanguageMetrics = metrics
  }
  
  setRawPronunciationMetrics(metrics: any): void {
    this.rawPronunciationMetrics = metrics
  }
  
  addTimelineEvent(type: SpeechTimelineEvent['type'], description: string): void {
    const timestamp = this.startTime ? Date.now() - this.startTime : 0
    this.timeline.push({ timestamp, type, description })
  }
  
  addSessionReplayEvent(event: Omit<SessionReplayEvent, 'timestamp'>): void {
    if (!this.startTime) return
    const timestamp = Date.now() - this.startTime
    this.sessionReplayEvents.push({
      timestamp,
      ...event
    })
  }
  
  getSessionReplayEvents(): SessionReplayEvent[] {
    return [...this.sessionReplayEvents]
  }
  
  private calculateDuration(): number {
    if (!this.startTime || !this.endTime) return 0
    return (this.endTime - this.startTime) / 1000
  }
  
  private calculateWordCount(): number {
    const fullText = this.transcript.join(' ')
    return fullText.split(/\s+/).filter(word => word.length > 0).length
  }
  
  private calculateWPM(): number {
    const duration = this.calculateDuration()
    if (duration === 0) return 0
    const wordCount = this.calculateWordCount()
    return Math.round((wordCount / duration) * 60)
  }
  
  private calculateAverage(values: number[]): number {
    if (values.length === 0) return 0
    return values.reduce((sum, val) => sum + val, 0) / values.length
  }
  
  private calculateLongestPause(): number {
    if (this.pauses.length === 0) return 0
    return Math.max(...this.pauses.map(p => p.duration))
  }
  
  private calculateAveragePause(): number {
    if (this.pauses.length === 0) return 0
    const total = this.pauses.reduce((sum, p) => sum + p.duration, 0)
    return total / this.pauses.length
  }
  
  private generateConfidenceScore(): number {
    const postureScore = this.calculateAverage(this.poseMetrics.bodyPosture) || 0
    const eyeScore = this.calculateAverage(this.poseMetrics.eyeContact) || 0
    const movementScore = this.calculateAverage(this.poseMetrics.handMovement) || 0
    
    // If no pose data available, return 0 (not implemented)
    if (this.poseMetrics.bodyPosture.length === 0 && 
        this.poseMetrics.eyeContact.length === 0 && 
        this.poseMetrics.handMovement.length === 0) {
      return 0
    }
    
    return Math.min(100, Math.round((postureScore + eyeScore + movementScore) / 3))
  }
  
  private calculateOverallPerformance(duration: number, wordCount: number, wpm: number, confidence: number, handMovement: number, bodyPosture: number, eyeContact: number, facialExpression: number): OverallScoreResult {
    const raw = this.rawBodyLanguageMetrics
    const rawPron = this.rawPronunciationMetrics
    
    // Use cached metrics instead of recalculating
    const pronunciation = rawPron?.pronunciationScore || 0
    const fillerCount = this.fillerWordInstances.length
    const pauseCount = this.pauses.length
    const audienceFocus = raw?.audienceFocusPercentage || 0
    const gestureSymmetry = raw?.gestureSymmetry || 0
    
    const breakdown: ScoreBreakdownItem[] = []
    
    // 1. Pronunciation (20% weight)
    let pronScore = pronunciation
    const pronDeductions: Array<{ reason: string; amount: number }> = []
    if (rawPron) {
      if (rawPron.recognitionFailures > 0) {
        const deduction = Math.min(rawPron.recognitionFailures * 3, 15)
        pronDeductions.push({ reason: `Recognition restarts (${rawPron.recognitionFailures})`, amount: deduction })
        pronScore -= deduction
      }
      if (rawPron.unknownWordRatio > 0.1) {
        const deduction = Math.round(rawPron.unknownWordRatio * 20)
        pronDeductions.push({ reason: `Unknown words (${(rawPron.unknownWordRatio * 100).toFixed(0)}%)`, amount: deduction })
        pronScore -= deduction
      }
      if (rawPron.recognitionConfidence < 0.8 && rawPron.recognitionConfidence > 0) {
        const deduction = Math.round((0.8 - rawPron.recognitionConfidence) * 25)
        pronDeductions.push({ reason: `Low recognition confidence (${(rawPron.recognitionConfidence * 100).toFixed(0)}%)`, amount: deduction })
        pronScore -= deduction
      }
    }
    pronScore = Math.max(0, pronScore)
    breakdown.push({
      metric: 'Pronunciation',
      rawValue: pronunciation,
      weight: 20,
      weightedScore: Math.round(pronScore * 0.2),
      deductions: pronDeductions,
      finalScore: Math.round(pronScore)
    })
    
    // 2. Confidence (15% weight)
    let confScore = confidence
    const confDeductions: Array<{ reason: string; amount: number }> = []
    if (raw) {
      if (raw.pacing) {
        confDeductions.push({ reason: 'Pacing detected', amount: 10 })
        confScore -= 10
      }
      if (raw.unstablePosture) {
        confDeductions.push({ reason: 'Unstable posture', amount: 8 })
        confScore -= 8
      }
    }
    confScore = Math.max(0, confScore)
    breakdown.push({
      metric: 'Confidence',
      rawValue: confidence,
      weight: 15,
      weightedScore: Math.round(confScore * 0.15),
      deductions: confDeductions,
      finalScore: Math.round(confScore)
    })
    
    // 3. Eye Contact (10% weight)
    let eyeScore = eyeContact
    const eyeDeductions: Array<{ reason: string; amount: number }> = []
    if (raw && raw.audienceFocusPercentage < 70) {
      const deduction = Math.round((70 - raw.audienceFocusPercentage) * 0.5)
      eyeDeductions.push({ reason: `Low audience focus (${raw.audienceFocusPercentage.toFixed(0)}%)`, amount: deduction })
      eyeScore -= deduction
    }
    eyeScore = Math.max(0, eyeScore)
    breakdown.push({
      metric: 'Eye Contact',
      rawValue: eyeContact,
      weight: 10,
      weightedScore: Math.round(eyeScore * 0.1),
      deductions: eyeDeductions,
      finalScore: Math.round(eyeScore)
    })
    
    // 4. Hand Movement (10% weight)
    let handScore = handMovement
    const handDeductions: Array<{ reason: string; amount: number }> = []
    if (raw) {
      if (raw.gestureCount < 5) {
        handDeductions.push({ reason: `Too few gestures (${raw.gestureCount})`, amount: 15 })
        handScore -= 15
      }
      if (raw.handsVisiblePercentage < 60) {
        const deduction = Math.round((60 - raw.handsVisiblePercentage) * 0.3)
        handDeductions.push({ reason: `Hands not visible enough (${raw.handsVisiblePercentage.toFixed(0)}%)`, amount: deduction })
        handScore -= deduction
      }
    }
    handScore = Math.max(0, handScore)
    breakdown.push({
      metric: 'Hand Movement',
      rawValue: handMovement,
      weight: 10,
      weightedScore: Math.round(handScore * 0.1),
      deductions: handDeductions,
      finalScore: Math.round(handScore)
    })
    
    // 5. Body Posture (10% weight)
    let postureScore = bodyPosture
    const postureDeductions: Array<{ reason: string; amount: number }> = []
    if (raw) {
      if (raw.shoulderAlignment < 70) {
        const deduction = Math.round((70 - raw.shoulderAlignment) * 0.4)
        postureDeductions.push({ reason: `Poor shoulder alignment (${raw.shoulderAlignment.toFixed(0)}%)`, amount: deduction })
        postureScore -= deduction
      }
      if (raw.bodyTilt > 15) {
        const deduction = Math.round((raw.bodyTilt - 15) * 1.5)
        postureDeductions.push({ reason: `Excessive body tilt (${raw.bodyTilt.toFixed(1)}°)`, amount: deduction })
        postureScore -= deduction
      }
    }
    postureScore = Math.max(0, postureScore)
    breakdown.push({
      metric: 'Body Posture',
      rawValue: bodyPosture,
      weight: 10,
      weightedScore: Math.round(postureScore * 0.1),
      deductions: postureDeductions,
      finalScore: Math.round(postureScore)
    })
    
    // 6. Speaking Speed (10% weight)
    let speedScore = Math.min(100, wpm > 0 ? Math.min(100, (wpm / 150) * 100) : 0)
    const speedDeductions: Array<{ reason: string; amount: number }> = []
    if (wpm > 150) {
      const deduction = Math.round((wpm - 150) * 0.5)
      speedDeductions.push({ reason: `Speaking too fast (${wpm} WPM)`, amount: deduction })
      speedScore -= deduction
    } else if (wpm < 80 && wpm > 0) {
      const deduction = Math.round((80 - wpm) * 0.4)
      speedDeductions.push({ reason: `Speaking too slow (${wpm} WPM)`, amount: deduction })
      speedScore -= deduction
    }
    speedScore = Math.max(0, speedScore)
    breakdown.push({
      metric: 'Speaking Speed',
      rawValue: speedScore,
      weight: 10,
      weightedScore: Math.round(speedScore * 0.1),
      deductions: speedDeductions,
      finalScore: Math.round(speedScore)
    })
    
    // 7. Pauses (5% weight)
    let pauseScore = 100
    const pauseDeductions: Array<{ reason: string; amount: number }> = []
    const avgPause = this.calculateAveragePause()
    if (avgPause > 3) {
      const deduction = Math.round((avgPause - 3) * 5)
      pauseDeductions.push({ reason: `Long pauses (avg ${avgPause.toFixed(1)}s)`, amount: deduction })
      pauseScore -= deduction
    }
    if (pauseCount > 10) {
      const deduction = Math.min((pauseCount - 10) * 2, 15)
      pauseDeductions.push({ reason: `Too many pauses (${pauseCount})`, amount: deduction })
      pauseScore -= deduction
    }
    pauseScore = Math.max(0, pauseScore)
    breakdown.push({
      metric: 'Pauses',
      rawValue: 100 - Math.round(pauseDeductions.reduce((sum, d) => sum + d.amount, 0)),
      weight: 5,
      weightedScore: Math.round(pauseScore * 0.05),
      deductions: pauseDeductions,
      finalScore: Math.round(pauseScore)
    })
    
    // 8. Filler Words (5% weight)
    let fillerScore = 100
    const fillerDeductions: Array<{ reason: string; amount: number }> = []
    if (fillerCount > 3) {
      const deduction = Math.min((fillerCount - 3) * 5, 25)
      fillerDeductions.push({ reason: `Filler words (${fillerCount})`, amount: deduction })
      fillerScore -= deduction
    }
    fillerScore = Math.max(0, fillerScore)
    breakdown.push({
      metric: 'Filler Words',
      rawValue: 100 - Math.round(fillerDeductions.reduce((sum, d) => sum + d.amount, 0)),
      weight: 5,
      weightedScore: Math.round(fillerScore * 0.05),
      deductions: fillerDeductions,
      finalScore: Math.round(fillerScore)
    })
    
    // 9. Audience Focus (5% weight)
    let focusScore = audienceFocus
    const focusDeductions: Array<{ reason: string; amount: number }> = []
    if (audienceFocus < 60) {
      const deduction = Math.round((60 - audienceFocus) * 0.5)
      focusDeductions.push({ reason: `Low audience focus (${audienceFocus.toFixed(0)}%)`, amount: deduction })
      focusScore -= deduction
    }
    focusScore = Math.max(0, focusScore)
    breakdown.push({
      metric: 'Audience Focus',
      rawValue: audienceFocus,
      weight: 5,
      weightedScore: Math.round(focusScore * 0.05),
      deductions: focusDeductions,
      finalScore: Math.round(focusScore)
    })
    
    // 10. Facial Stability (5% weight)
    let facialScore = facialExpression
    const facialDeductions: Array<{ reason: string; amount: number }> = []
    if (raw) {
      if (raw.headShaking) {
        facialDeductions.push({ reason: 'Head shaking detected', amount: 15 })
        facialScore -= 15
      }
      if (raw.excessiveHeadMovement) {
        facialDeductions.push({ reason: 'Excessive head movement', amount: 10 })
        facialScore -= 10
      }
    }
    facialScore = Math.max(0, facialScore)
    breakdown.push({
      metric: 'Facial Stability',
      rawValue: facialExpression,
      weight: 5,
      weightedScore: Math.round(facialScore * 0.05),
      deductions: facialDeductions,
      finalScore: Math.round(facialScore)
    })
    
    // 11. Gesture Quality (5% weight)
    let gestureScore = gestureSymmetry * 100
    const gestureDeductions: Array<{ reason: string; amount: number }> = []
    if (raw) {
      if (gestureSymmetry < 0.5) {
        gestureDeductions.push({ reason: `Poor gesture symmetry (${(gestureSymmetry * 100).toFixed(0)}%)`, amount: 20 })
        gestureScore -= 20
      }
    }
    gestureScore = Math.max(0, gestureScore)
    breakdown.push({
      metric: 'Gesture Quality',
      rawValue: gestureSymmetry * 100,
      weight: 5,
      weightedScore: Math.round(gestureScore * 0.05),
      deductions: gestureDeductions,
      finalScore: Math.round(gestureScore)
    })
    
    // Calculate overall score
    const overallScore = breakdown.reduce((sum, item) => sum + item.weightedScore, 0)
    
    // Determine grade
    let grade: 'A' | 'B' | 'C' | 'D' | 'F'
    if (overallScore >= 90) grade = 'A'
    else if (overallScore >= 80) grade = 'B'
    else if (overallScore >= 70) grade = 'C'
    else if (overallScore >= 60) grade = 'D'
    else grade = 'F'
    
    return {
      overallScore: Math.round(overallScore),
      grade,
      scoreBreakdown: breakdown
    }
  }
  
  private generateFeedback(): string[] {
    const feedback: string[] = []
    const raw = this.rawBodyLanguageMetrics
    const rawPron = this.rawPronunciationMetrics
    const confidence = this.generateConfidenceScore()
    const wpm = this.calculateWPM()
    const fillerCount = this.fillerWords.size
    
    if (!raw) {
      feedback.push('Body language data not available for detailed analysis.')
      return feedback
    }
    
    // Pronunciation feedback based on real measurements
    if (rawPron) {
      if (rawPron.pronunciationScore >= 90) {
        feedback.push(`Excellent pronunciation with a score of ${rawPron.pronunciationScore.toFixed(0)}/100.`)
      } else if (rawPron.pronunciationScore >= 75) {
        feedback.push(`Good pronunciation with a score of ${rawPron.pronunciationScore.toFixed(0)}/100.`)
      } else if (rawPron.pronunciationScore >= 60) {
        feedback.push(`Average pronunciation with a score of ${rawPron.pronunciationScore.toFixed(0)}/100. Room for improvement.`)
      } else {
        feedback.push(`Pronunciation needs improvement (${rawPron.pronunciationScore.toFixed(0)}/100). Focus on clarity.`)
      }
      
      if (rawPron.recognitionConfidence > 0.8) {
        feedback.push(`Speech recognition confidence was high at ${(rawPron.recognitionConfidence * 100).toFixed(0)}%.`)
      } else if (rawPron.recognitionConfidence > 0) {
        feedback.push(`Speech recognition confidence was ${(rawPron.recognitionConfidence * 100).toFixed(0)}%. Work on articulation.`)
      }
      
      if (rawPron.recognitionFailures > 0) {
        feedback.push(`${rawPron.recognitionFailures} recognition error(s) occurred during speech.`)
      }
      
      if (rawPron.unknownWordRatio > 0.2) {
        feedback.push(`${(rawPron.unknownWordRatio * 100).toFixed(0)}% of words had low recognition confidence.`)
      }
    }
    
    // Eye contact feedback based on real measurements
    if (raw.audienceFocusPercentage > 85) {
      feedback.push(`You maintained excellent audience focus for ${raw.audienceFocusPercentage.toFixed(0)}% of the presentation.`)
    } else if (raw.audienceFocusPercentage > 70) {
      feedback.push(`You maintained audience focus for ${raw.audienceFocusPercentage.toFixed(0)}% of the presentation, which is good but could be improved.`)
    } else {
      feedback.push(`Your audience focus was ${raw.audienceFocusPercentage.toFixed(0)}%. Practice maintaining more consistent eye contact.`)
    }
    
    // Face visibility feedback
    if (raw.faceVisiblePercentage > 90) {
      feedback.push(`Your face was clearly visible for ${raw.faceVisiblePercentage.toFixed(0)}% of the speech, ensuring good connection with the audience.`)
    } else if (raw.faceVisiblePercentage > 75) {
      feedback.push(`Your face was visible for ${raw.faceVisiblePercentage.toFixed(0)}% of the speech. Try to keep your face more consistently visible.`)
    } else {
      feedback.push(`Your face was only visible for ${raw.faceVisiblePercentage.toFixed(0)}% of the speech. Ensure you stay in frame throughout.`)
    }
    
    // Hand movement feedback based on real measurements
    if (raw.gestureCount > 20) {
      feedback.push(`You performed ${raw.gestureCount} natural gestures throughout the presentation.`)
    } else if (raw.gestureCount > 10) {
      feedback.push(`You performed ${raw.gestureCount} gestures. Consider using more hand movements to enhance your message.`)
    } else {
      feedback.push(`You performed only ${raw.gestureCount} gestures. Increase hand movements to make your presentation more engaging.`)
    }
    
    // Gesture symmetry feedback
    if (raw.gestureSymmetry > 0.7) {
      feedback.push(`Your hand gestures showed good symmetry (${(raw.gestureSymmetry * 100).toFixed(0)}%), indicating balanced use of both hands.`)
    } else if (raw.gestureSymmetry > 0.4) {
      feedback.push(`Your gesture symmetry was ${(raw.gestureSymmetry * 100).toFixed(0)}%. Try to use both hands more evenly.`)
    } else {
      feedback.push(`Your gesture symmetry was low (${(raw.gestureSymmetry * 100).toFixed(0)}%), suggesting one hand was used significantly more than the other.`)
    }
    
    // Hands visible feedback
    if (raw.handsVisiblePercentage > 80) {
      feedback.push(`Your hands were visible for ${raw.handsVisiblePercentage.toFixed(0)}% of the speech, allowing gestures to be seen clearly.`)
    } else if (raw.handsVisiblePercentage > 60) {
      feedback.push(`Your hands were visible for ${raw.handsVisiblePercentage.toFixed(0)}% of the speech. Keep hands in frame more consistently.`)
    } else {
      feedback.push(`Your hands were only visible for ${raw.handsVisiblePercentage.toFixed(0)}% of the speech. Keep your hands visible to enhance communication.`)
    }
    
    // Posture feedback based on real measurements
    if (raw.shoulderAlignment > 85) {
      feedback.push(`Your shoulders remained level for ${raw.shoulderAlignment.toFixed(0)}% of the speech, showing excellent posture.`)
    } else if (raw.shoulderAlignment > 70) {
      feedback.push(`Your shoulder alignment was ${raw.shoulderAlignment.toFixed(0)}%. Work on keeping shoulders more consistently level.`)
    } else {
      feedback.push(`Your shoulder alignment was ${raw.shoulderAlignment.toFixed(0)}%. Focus on maintaining level shoulders throughout.`)
    }
    
    // Hip alignment feedback
    if (raw.hipAlignment > 85) {
      feedback.push(`Your hip alignment was excellent at ${raw.hipAlignment.toFixed(0)}%, indicating stable lower body posture.`)
    } else if (raw.hipAlignment > 70) {
      feedback.push(`Your hip alignment was ${raw.hipAlignment.toFixed(0)}%. Ensure your weight is evenly distributed.`)
    } else {
      feedback.push(`Your hip alignment was ${raw.hipAlignment.toFixed(0)}%. Practice standing with weight evenly on both feet.`)
    }
    
    // Body tilt feedback
    if (raw.bodyTilt < 10) {
      feedback.push(`Your body remained upright with minimal tilting (${raw.bodyTilt.toFixed(1)}%), showing confident posture.`)
    } else if (raw.bodyTilt < 20) {
      feedback.push(`Some body tilting was detected (${raw.bodyTilt.toFixed(1)}%). Try to maintain a more centered position.`)
    } else {
      feedback.push(`Significant body tilting was detected (${raw.bodyTilt.toFixed(1)}%). Focus on standing straight and centered.`)
    }
    
    // Head movement feedback
    if (raw.headShaking) {
      feedback.push('Head shaking was detected during the presentation. Try to keep head movements more controlled.')
    } else if (raw.excessiveHeadMovement) {
      feedback.push('Excessive head movement was detected. Keep head movements more deliberate and controlled.')
    } else {
      feedback.push('Head movements were controlled and appropriate throughout the presentation.')
    }
    
    // Standing stability feedback
    if (raw.pacing) {
      feedback.push('Pacing behavior was detected. Try to stand more still to project confidence.')
    } else if (raw.unstablePosture) {
      feedback.push('Unstable posture was detected. Focus on maintaining a solid, grounded stance.')
    } else {
      feedback.push('Your standing posture was stable throughout, projecting confidence and authority.')
    }
    
    // Speaking pace feedback
    if (wpm > 140) {
      feedback.push(`Your speaking pace was ${wpm} WPM, which is quite fast. Consider slowing down for better clarity.`)
    } else if (wpm < 100) {
      feedback.push(`Your speaking pace was ${wpm} WPM, which is slow. Consider increasing speed for better engagement.`)
    } else {
      feedback.push(`Your speaking pace was ${wpm} WPM, which is comfortable and appropriate.`)
    }
    
    // Filler words feedback
    if (fillerCount === 0) {
      feedback.push('Excellent! No filler words were detected during your speech.')
    } else if (fillerCount <= 3) {
      feedback.push(`You used only ${fillerCount} filler word(s). This shows good control over your speech patterns.`)
    } else if (fillerCount <= 7) {
      feedback.push(`You used ${fillerCount} filler words. Practice reducing them for cleaner, more professional speech.`)
    } else {
      feedback.push(`You used ${fillerCount} filler words. Focus on eliminating ums, uhs, and likes to improve clarity.`)
    }
    
    // Confidence feedback
    if (confidence > 85) {
      feedback.push('High confidence was displayed throughout the presentation based on your body language metrics.')
    } else if (confidence > 70) {
      feedback.push('Confidence was good but could be strengthened through more consistent body language.')
    } else {
      feedback.push('Build confidence through more practice and preparation, focusing on stable posture and eye contact.')
    }
    
    return feedback
  }
  
  private generateSuggestions(): string[] {
    const suggestions: string[] = []
    const raw = this.rawBodyLanguageMetrics
    const wpm = this.calculateWPM()
    const confidence = this.generateConfidenceScore()
    const fillerCount = this.fillerWords.size
    
    if (!raw) {
      suggestions.push('Practice maintaining consistent eye contact with the camera.')
      suggestions.push('Use hand gestures to emphasize key points.')
      suggestions.push('Maintain stable posture throughout your speech.')
      return suggestions
    }
    
    // Generate prioritized suggestions based on weakest areas
    
    // Eye contact suggestions
    if (raw.audienceFocusPercentage < 70) {
      suggestions.push('Practice maintaining eye contact by looking directly at the camera for 3-4 seconds at a time.')
    }
    
    // Hand gesture suggestions
    if (raw.gestureCount < 10) {
      suggestions.push('Practice using hand gestures to emphasize key points - aim for at least 15 gestures per presentation.')
    } else if (raw.gestureSymmetry < 0.5) {
      suggestions.push('Practice using both hands equally to improve gesture balance and symmetry.')
    }
    
    // Posture suggestions
    if (raw.shoulderAlignment < 70) {
      suggestions.push('Practice standing with shoulders level - check your posture in a mirror before presenting.')
    } else if (raw.bodyTilt > 15) {
      suggestions.push('Focus on standing straight and centered - avoid leaning to one side.')
    }
    
    // Face visibility suggestions
    if (raw.faceVisiblePercentage < 75) {
      suggestions.push('Ensure your face stays in frame throughout the presentation for better audience connection.')
    }
    
    // Standing stability suggestions
    if (raw.pacing) {
      suggestions.push('Practice standing still - plant your feet shoulder-width apart and avoid unnecessary movement.')
    } else if (raw.unstablePosture) {
      suggestions.push('Work on maintaining a stable, grounded stance throughout your presentation.')
    }
    
    // Head movement suggestions
    if (raw.headShaking) {
      suggestions.push('Practice keeping head movements controlled and deliberate - avoid unconscious shaking.')
    } else if (raw.excessiveHeadMovement) {
      suggestions.push('Reduce excessive head movements - keep head still and turn it purposefully when needed.')
    }
    
    // Speaking pace suggestions
    if (wpm > 140) {
      suggestions.push('Practice slowing down your speaking pace - aim for 120-140 WPM for better clarity.')
    } else if (wpm < 100) {
      suggestions.push('Practice increasing your speaking pace - aim for 120-140 WPM for better engagement.')
    }
    
    // Filler word suggestions
    if (fillerCount > 7) {
      suggestions.push('Record yourself speaking and count filler words - practice replacing them with brief pauses.')
    }
    
    // Ensure we have at least 5 suggestions
    if (suggestions.length < 5) {
      if (raw.handsVisiblePercentage < 70) {
        suggestions.push('Keep your hands visible in frame to enhance your communication.')
      }
      if (raw.hipAlignment < 70) {
        suggestions.push('Distribute your weight evenly on both feet for better stability.')
      }
    }
    
    return suggestions.slice(0, 5) // Return top 5 suggestions
  }
  
  private generateStrengths(): string[] {
    const strengths: string[] = []
    const raw = this.rawBodyLanguageMetrics
    
    if (!raw) return ['Good effort in presenting.']
    
    if (raw.audienceFocusPercentage > 85) {
      strengths.push(`Excellent audience focus maintained at ${raw.audienceFocusPercentage.toFixed(0)}%`)
    }
    
    if (raw.faceVisiblePercentage > 90) {
      strengths.push(`Face clearly visible for ${raw.faceVisiblePercentage.toFixed(0)}% of speech`)
    }
    
    if (raw.gestureCount > 20) {
      strengths.push(`Strong use of gestures with ${raw.gestureCount} natural movements`)
    }
    
    if (raw.gestureSymmetry > 0.7) {
      strengths.push(`Excellent gesture symmetry at ${(raw.gestureSymmetry * 100).toFixed(0)}%`)
    }
    
    if (raw.shoulderAlignment > 85) {
      strengths.push(`Shoulders remained level for ${raw.shoulderAlignment.toFixed(0)}% of speech`)
    }
    
    if (raw.hipAlignment > 85) {
      strengths.push(`Excellent hip alignment at ${raw.hipAlignment.toFixed(0)}%`)
    }
    
    if (raw.bodyTilt < 10) {
      strengths.push(`Body remained upright with minimal tilting (${raw.bodyTilt.toFixed(1)}%)`)
    }
    
    if (!raw.headShaking && !raw.excessiveHeadMovement) {
      strengths.push('Head movements were controlled and appropriate')
    }
    
    if (!raw.pacing && !raw.unstablePosture) {
      strengths.push('Standing posture was stable throughout')
    }
    
    const wpm = this.calculateWPM()
    if (wpm >= 100 && wpm <= 140) {
      strengths.push(`Speaking pace was optimal at ${wpm} WPM`)
    }
    
    const fillerCount = this.fillerWords.size
    if (fillerCount <= 3) {
      strengths.push(`Minimal filler words used (${fillerCount})`)
    }
    
    return strengths.length > 0 ? strengths : ['Good effort in presenting.']
  }
  
  private generateAreasForImprovement(): string[] {
    const areas: string[] = []
    const raw = this.rawBodyLanguageMetrics
    
    if (!raw) return ['Practice more to improve overall performance.']
    
    if (raw.audienceFocusPercentage < 70) {
      areas.push(`Audience focus needs improvement (${raw.audienceFocusPercentage.toFixed(0)}%)`)
    }
    
    if (raw.faceVisiblePercentage < 75) {
      areas.push(`Face visibility needs improvement (${raw.faceVisiblePercentage.toFixed(0)}%)`)
    }
    
    if (raw.gestureCount < 10) {
      areas.push(`Increase gesture count (currently ${raw.gestureCount})`)
    }
    
    if (raw.gestureSymmetry < 0.5) {
      areas.push(`Improve gesture symmetry (currently ${(raw.gestureSymmetry * 100).toFixed(0)}%)`)
    }
    
    if (raw.shoulderAlignment < 70) {
      areas.push(`Improve shoulder alignment (currently ${raw.shoulderAlignment.toFixed(0)}%)`)
    }
    
    if (raw.hipAlignment < 70) {
      areas.push(`Improve hip alignment (currently ${raw.hipAlignment.toFixed(0)}%)`)
    }
    
    if (raw.bodyTilt > 20) {
      areas.push(`Reduce body tilting (currently ${raw.bodyTilt.toFixed(1)}%)`)
    }
    
    if (raw.headShaking) {
      areas.push('Eliminate head shaking')
    }
    
    if (raw.excessiveHeadMovement) {
      areas.push('Reduce excessive head movement')
    }
    
    if (raw.pacing) {
      areas.push('Eliminate pacing behavior')
    }
    
    if (raw.unstablePosture) {
      areas.push('Improve standing stability')
    }
    
    const wpm = this.calculateWPM()
    if (wpm > 140) {
      areas.push('Slow down speaking pace')
    } else if (wpm < 100 && wpm > 0) {
      areas.push('Increase speaking pace')
    }
    
    const fillerCount = this.fillerWords.size
    if (fillerCount > 7) {
      areas.push(`Reduce filler words (currently ${fillerCount})`)
    }
    
    return areas.length > 0 ? areas : ['Continue practicing to refine skills.']
  }
  
  private generateActionPlan(): string[] {
    const actions: string[] = []
    const raw = this.rawBodyLanguageMetrics
    
    if (!raw) {
      actions.push('Practice maintaining consistent eye contact')
      actions.push('Use hand gestures to emphasize key points')
      actions.push('Maintain stable posture throughout speech')
      return actions
    }
    
    // Prioritize actions based on weakest areas
    
    if (raw.audienceFocusPercentage < 70) {
      actions.push('Practice eye contact: look at camera for 3-4 seconds at a time')
    }
    
    if (raw.gestureCount < 10) {
      actions.push('Practice 15+ gestures per presentation to enhance communication')
    }
    
    if (raw.gestureSymmetry < 0.5) {
      actions.push('Practice using both hands equally for better gesture balance')
    }
    
    if (raw.shoulderAlignment < 70) {
      actions.push('Check posture in mirror before presenting - keep shoulders level')
    }
    
    if (raw.bodyTilt > 15) {
      actions.push('Stand straight and centered - avoid leaning to one side')
    }
    
    if (raw.faceVisiblePercentage < 75) {
      actions.push('Ensure face stays in frame throughout presentation')
    }
    
    if (raw.pacing) {
      actions.push('Plant feet shoulder-width apart and stand still')
    }
    
    if (raw.unstablePosture) {
      actions.push('Practice grounded stance with weight evenly distributed')
    }
    
    if (raw.headShaking) {
      actions.push('Practice keeping head movements controlled and deliberate')
    }
    
    const wpm = this.calculateWPM()
    if (wpm > 140) {
      actions.push('Practice slowing down to 120-140 WPM for better clarity')
    } else if (wpm < 100) {
      actions.push('Practice increasing speed to 120-140 WPM for engagement')
    }
    
    const fillerCount = this.fillerWords.size
    if (fillerCount > 7) {
      actions.push('Record yourself and practice replacing filler words with pauses')
    }
    
    return actions.slice(0, 5)
  }
  
  private generatePerformanceTimeline(): Array<{ phase: string; confidence: number; eyeContact: number; handMovement: number; posture: number }> {
    const timeline: Array<{ phase: string; confidence: number; eyeContact: number; handMovement: number; posture: number }> = []
    const raw = this.rawBodyLanguageMetrics
    const bodyTimeline = this.bodyLanguageTimeline
    
    if (!raw || bodyTimeline.length === 0) {
      return [
        { phase: 'Introduction', confidence: 70, eyeContact: 70, handMovement: 70, posture: 70 },
        { phase: 'Body', confidence: 75, eyeContact: 75, handMovement: 75, posture: 75 },
        { phase: 'Conclusion', confidence: 80, eyeContact: 80, handMovement: 80, posture: 80 }
      ]
    }
    
    const duration = this.calculateDuration()
    const introEnd = duration * 0.2 // First 20% is introduction
    const bodyEnd = duration * 0.8 // Until 80% is body
    
    // Calculate averages for each phase
    const introMetrics = this.calculateTimelinePhaseMetrics(bodyTimeline, 0, introEnd)
    const bodyMetrics = this.calculateTimelinePhaseMetrics(bodyTimeline, introEnd, bodyEnd)
    const conclusionMetrics = this.calculateTimelinePhaseMetrics(bodyTimeline, bodyEnd, duration)
    
    timeline.push({
      phase: 'Introduction',
      confidence: introMetrics.confidence,
      eyeContact: introMetrics.eyeContact,
      handMovement: introMetrics.handMovement,
      posture: introMetrics.posture
    })
    
    timeline.push({
      phase: 'Body',
      confidence: bodyMetrics.confidence,
      eyeContact: bodyMetrics.eyeContact,
      handMovement: bodyMetrics.handMovement,
      posture: bodyMetrics.posture
    })
    
    timeline.push({
      phase: 'Conclusion',
      confidence: conclusionMetrics.confidence,
      eyeContact: conclusionMetrics.eyeContact,
      handMovement: conclusionMetrics.handMovement,
      posture: conclusionMetrics.posture
    })
    
    return timeline
  }
  
  private calculateTimelinePhaseMetrics(timeline: Array<{ timestamp: number; confidence: number; eyeContact: number; posture: number; handMovement: number }>, startTime: number, endTime: number): { confidence: number; eyeContact: number; handMovement: number; posture: number } {
    const phaseEntries = timeline.filter(entry => entry.timestamp >= startTime * 1000 && entry.timestamp <= endTime * 1000)
    
    if (phaseEntries.length === 0) {
      return { confidence: 0, eyeContact: 0, handMovement: 0, posture: 0 }
    }
    
    const avgConfidence = phaseEntries.reduce((sum, e) => sum + e.confidence, 0) / phaseEntries.length
    const avgEyeContact = phaseEntries.reduce((sum, e) => sum + e.eyeContact, 0) / phaseEntries.length
    const avgHandMovement = phaseEntries.reduce((sum, e) => sum + e.handMovement, 0) / phaseEntries.length
    const avgPosture = phaseEntries.reduce((sum, e) => sum + e.posture, 0) / phaseEntries.length
    
    return {
      confidence: avgConfidence,
      eyeContact: avgEyeContact,
      handMovement: avgHandMovement,
      posture: avgPosture
    }
  }
  
  generateAnalysis(): SpeechAnalysisData {
    const duration = this.calculateDuration()
    const wordCount = this.calculateWordCount()
    const wpm = this.calculateWPM()
    const confidence = this.generateConfidenceScore()
    
    // Cache average body metrics to avoid recalculation
    const avgHandMovement = this.calculateAverage(this.poseMetrics.handMovement) || 0
    const avgBodyPosture = this.calculateAverage(this.poseMetrics.bodyPosture) || 0
    const avgEyeContact = this.calculateAverage(this.poseMetrics.eyeContact) || 0
    const avgFacialExpression = this.calculateAverage(this.poseMetrics.facialExpression) || 0
    
    // Calculate filler frequency (filler words per minute)
    const fillerFrequency = duration > 0 ? (this.fillerWordInstances.length / (duration / 60)) : 0
    
    // Calculate overall performance using the centralized scoring engine
    const overallScoreResult = this.calculateOverallPerformance(duration, wordCount, wpm, confidence, avgHandMovement, avgBodyPosture, avgEyeContact, avgFacialExpression)
    
    return {
      duration,
      wordCount,
      wpm,
      pauses: this.pauses.length,
      longestPause: this.calculateLongestPause(),
      averagePause: this.calculateAveragePause(),
      fillerWords: this.fillerWordInstances.length,
      fillerWordList: [...this.fillerWordInstances],
      fillerFrequency,
      transcript: this.fullTranscript,
      
      confidence,
      pronunciation: this.rawPronunciationMetrics?.pronunciationScore || 0,
      speakingSpeed: Math.min(100, wpm > 0 ? Math.min(100, (wpm / 150) * 100) : 0),
      
      handMovement: Math.round(avgHandMovement),
      bodyPosture: Math.round(avgBodyPosture),
      eyeContact: Math.round(avgEyeContact),
      facialExpression: Math.round(avgFacialExpression),
      
      audienceEngagement: Math.round((confidence + avgEyeContact) / 2),
      overallPerformance: overallScoreResult.overallScore,
      
      timeline: this.timeline,
      bodyLanguageTimeline: this.bodyLanguageTimeline,
      confidenceHistory: this.confidenceHistory,
      sessionReplayEvents: this.sessionReplayEvents,
      rawBodyLanguage: this.rawBodyLanguageMetrics || {
        gestureCount: 0,
        gestureSymmetry: 0,
        handsVisiblePercentage: 0,
        shoulderAlignment: 0,
        bodyTilt: 0,
        pacing: false,
        unstablePosture: false,
        audienceFocusPercentage: 0
      },
      rawPronunciation: this.rawPronunciationMetrics || {
        recognitionConfidence: 0,
        recognitionFailures: 0,
        unknownWordRatio: 0,
        pronunciationScore: 0
      },
      strengths: this.generateStrengths(),
      areasForImprovement: this.generateAreasForImprovement(),
      actionPlan: this.generateActionPlan(),
      performanceTimeline: this.generatePerformanceTimeline(),
      feedback: this.generateFeedback(),
      suggestions: this.generateSuggestions(),
      scoreBreakdown: overallScoreResult.scoreBreakdown,
      overallGrade: overallScoreResult.grade
    }
  }
  
  getRealtimeMetrics(): RealtimeMetrics {
    const duration = this.calculateDuration()
    const wordCount = this.calculateWordCount()
    const currentWpm = this.calculateWPM() // Reuse existing calculation
    
    return {
      currentWpm,
      currentVolume: 0, // NOT IMPLEMENTED - requires actual audio volume analysis
      currentConfidence: this.generateConfidenceScore(),
      isPaused: this.pauseStart !== null,
      fillerWordDetected: this.fillerWordInstances.length > 0
    }
  }
  
  isCurrentlyRecording(): boolean {
    return this.isRecording
  }
}

let analysisInstance: SpeechAnalysisService | null = null

export function getSpeechAnalysisService(): SpeechAnalysisService {
  if (!analysisInstance) {
    analysisInstance = new SpeechAnalysisService()
  }
  return analysisInstance
}

export function cleanupSpeechAnalysisService(): void {
  if (analysisInstance) {
    analysisInstance = null
  }
}
