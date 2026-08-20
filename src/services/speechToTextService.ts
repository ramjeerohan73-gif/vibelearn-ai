export type SpeechRecognitionState = 'idle' | 'listening' | 'processing' | 'error'

export interface SpeechRecognitionResult {
  transcript: string
  confidence: number
  language: string
  isFinal: boolean
}

export interface PronunciationMetrics {
  recognitionConfidence: number // Average confidence score
  recognitionFailures: number // Number of recognition errors
  recognitionRestarts: number // Number of times recognition restarted
  unknownWordRatio: number // Ratio of words with low confidence
  partialWordRatio: number // Ratio of interim results that were corrected
  transcriptCompleteness: number // Ratio of final results to total results
  pronunciationScore: number // Overall pronunciation score (0-100)
}

export interface SpeechToTextConfig {
  language: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
}

class SpeechToTextService {
  private recognition: any = null
  private isSupported = false
  private state: SpeechRecognitionState = 'idle'
  private listeners: Set<(result: SpeechRecognitionResult) => void> = new Set()
  private errorListeners: Set<(error: Error) => void> = new Set()
  private stateListeners: Set<(state: SpeechRecognitionState) => void> = new Set()
  
  // Pronunciation tracking
  private confidenceScores: number[] = []
  private recognitionErrors: number = 0
  private recognitionRestartCount: number = 0
  private lowConfidenceWords: number = 0
  private totalWords: number = 0
  private interimResults: number = 0
  private finalResults: number = 0
  private previousTranscript: string = ''
  private isTracking: boolean = false

  constructor() {
    this.isSupported = this.checkSupport()
  }

  private checkSupport(): boolean {
    if (typeof window === 'undefined') return false
    
    const SpeechRecognition = (window as any).SpeechRecognition || 
                              (window as any).webkitSpeechRecognition
    
    return !!SpeechRecognition
  }

  private setState(newState: SpeechRecognitionState) {
    this.state = newState
    this.stateListeners.forEach(listener => listener(newState))
  }

  public getState(): SpeechRecognitionState {
    return this.state
  }

  public isBrowserSupported(): boolean {
    return this.isSupported
  }

  public initialize(config: SpeechToTextConfig): boolean {
    if (!this.isSupported) {
      console.warn('Speech recognition is not supported in this browser')
      return false
    }

    const SpeechRecognition = (window as any).SpeechRecognition || 
                              (window as any).webkitSpeechRecognition

    this.recognition = new SpeechRecognition()
    this.recognition.lang = config.language
    this.recognition.continuous = config.continuous
    this.recognition.interimResults = config.interimResults
    this.recognition.maxAlternatives = config.maxAlternatives

    this.recognition.onstart = () => {
      this.setState('listening')
    }

    this.recognition.onresult = (event: any) => {
      const result = event.results[event.results.length - 1]
      const transcript = result[0].transcript
      const confidence = result[0].confidence || 0
      const language = this.recognition.lang
      const isFinal = result.isFinal

      // Track pronunciation metrics if enabled
      if (this.isTracking) {
        this.trackPronunciationMetrics(transcript, confidence, isFinal)
      }

      this.listeners.forEach(listener => {
        listener({
          transcript,
          confidence,
          language,
          isFinal,
        })
      })
    }

    this.recognition.onerror = (event: any) => {
      const error = new Error(event.error || 'Speech recognition error')
      this.setState('error')
      
      // Track recognition errors
      if (this.isTracking) {
        this.recognitionErrors++
      }
      
      this.errorListeners.forEach(listener => listener(error))
    }

    this.recognition.onend = () => {
      if (this.state === 'listening') {
        this.setState('idle')
      }
    }

    return true
  }

  public start(): boolean {
    if (!this.recognition) {
      console.error('Speech recognition not initialized')
      return false
    }

    if (this.state === 'listening') {
      return true
    }

    try {
      this.recognition.start()
      return true
    } catch (error) {
      console.error('Failed to start speech recognition:', error)
      this.setState('error')
      
      // Track restart if tracking is enabled
      if (this.isTracking) {
        this.recognitionRestartCount++
      }
      
      return false
    }
  }

  public stop(): void {
    if (this.recognition && this.state === 'listening') {
      try {
        this.recognition.stop()
        this.setState('idle')
      } catch (error) {
        console.error('Failed to stop speech recognition:', error)
      }
    }
  }

  public abort(): void {
    if (this.recognition) {
      try {
        this.recognition.abort()
        this.setState('idle')
      } catch (error) {
        console.error('Failed to abort speech recognition:', error)
      }
    }
  }

  public onResult(callback: (result: SpeechRecognitionResult) => void): () => void {
    this.listeners.add(callback)
    return () => this.listeners.delete(callback)
  }

  public onError(callback: (error: Error) => void): () => void {
    this.errorListeners.add(callback)
    return () => this.errorListeners.delete(callback)
  }

  public onStateChange(callback: (state: SpeechRecognitionState) => void): () => void {
    this.stateListeners.add(callback)
    callback(this.state)
    return () => this.stateListeners.delete(callback)
  }

  public updateLanguage(language: string): void {
    if (this.recognition) {
      this.recognition.lang = language
    }
  }

  public dispose(): void {
    this.stop()
    this.listeners.clear()
    this.errorListeners.clear()
    this.stateListeners.clear()
    this.recognition = null
  }

  public startPronunciationTracking(): void {
    this.isTracking = true
    this.resetPronunciationMetrics()
  }

  public stopPronunciationTracking(): void {
    this.isTracking = false
  }

  private resetPronunciationMetrics(): void {
    this.confidenceScores = []
    this.recognitionErrors = 0
    this.recognitionRestartCount = 0
    this.lowConfidenceWords = 0
    this.totalWords = 0
    this.interimResults = 0
    this.finalResults = 0
    this.previousTranscript = ''
  }

  private trackPronunciationMetrics(transcript: string, confidence: number, isFinal: boolean): void {
    // Track confidence scores
    if (confidence > 0) {
      this.confidenceScores.push(confidence)
    }

    // Count words
    const words = transcript.trim().split(/\s+/).filter(w => w.length > 0)
    this.totalWords += words.length

    // Track low confidence words (confidence < 0.7)
    if (confidence < 0.7 && confidence > 0) {
      this.lowConfidenceWords += words.length
    }

    // Track interim vs final results
    if (isFinal) {
      this.finalResults++
      
      // Check if this final result corrected a previous interim result
      if (this.previousTranscript && transcript !== this.previousTranscript) {
        this.interimResults++
      }
      this.previousTranscript = transcript
    } else {
      this.interimResults++
    }
  }

  public getPronunciationMetrics(): PronunciationMetrics {
    const avgConfidence = this.confidenceScores.length > 0
      ? this.confidenceScores.reduce((sum, c) => sum + c, 0) / this.confidenceScores.length
      : 0

    const unknownWordRatio = this.totalWords > 0
      ? this.lowConfidenceWords / this.totalWords
      : 0

    const partialWordRatio = (this.interimResults + this.finalResults) > 0
      ? this.interimResults / (this.interimResults + this.finalResults)
      : 0

    const transcriptCompleteness = (this.interimResults + this.finalResults) > 0
      ? this.finalResults / (this.interimResults + this.finalResults)
      : 0

    // Calculate overall pronunciation score
    const pronunciationScore = this.calculatePronunciationScore(
      avgConfidence,
      unknownWordRatio,
      partialWordRatio,
      transcriptCompleteness,
      this.recognitionErrors,
      this.recognitionRestartCount
    )

    return {
      recognitionConfidence: avgConfidence,
      recognitionFailures: this.recognitionErrors,
      recognitionRestarts: this.recognitionRestartCount,
      unknownWordRatio,
      partialWordRatio,
      transcriptCompleteness,
      pronunciationScore
    }
  }

  private calculatePronunciationScore(
    avgConfidence: number,
    unknownWordRatio: number,
    partialWordRatio: number,
    transcriptCompleteness: number,
    errors: number,
    restarts: number
  ): number {
    let score = 100

    // Confidence impact (40% weight)
    score -= (1 - avgConfidence) * 40

    // Unknown word ratio impact (20% weight)
    score -= unknownWordRatio * 20

    // Partial word ratio impact (15% weight)
    score -= partialWordRatio * 15

    // Transcript completeness impact (15% weight)
    score -= (1 - transcriptCompleteness) * 15

    // Errors impact (5% weight per error, max 10%)
    score -= Math.min(errors * 5, 10)

    // Restarts impact (5% weight per restart, max 10%)
    score -= Math.min(restarts * 5, 10)

    return Math.max(0, Math.min(100, Math.round(score)))
  }

  public getPronunciationGrade(): string {
    const metrics = this.getPronunciationMetrics()
    const score = metrics.pronunciationScore

    if (score >= 90) return 'Excellent'
    if (score >= 75) return 'Good'
    if (score >= 60) return 'Average'
    return 'Needs Improvement'
  }
}

let serviceInstance: SpeechToTextService | null = null

export function getSpeechToTextService(): SpeechToTextService {
  if (!serviceInstance) {
    serviceInstance = new SpeechToTextService()
  }
  return serviceInstance
}

export function disposeSpeechToTextService(): void {
  if (serviceInstance) {
    serviceInstance.dispose()
    serviceInstance = null
  }
}
