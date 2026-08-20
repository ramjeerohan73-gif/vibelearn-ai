import { BodyPartDetection } from './poseDetection'

export type ReadinessStatus = 'not-ready' | 'detecting' | 'ready'

export interface ReadinessState {
  shoulder: ReadinessStatus
  face: ReadinessStatus
  hand: ReadinessStatus
  leg: ReadinessStatus
}

export interface ValidatorConfig {
  requiredDetectionTime: number // milliseconds
  lostDetectionGracePeriod: number // milliseconds
}

const DEFAULT_CONFIG: ValidatorConfig = {
  requiredDetectionTime: 800, // 0.8 seconds - faster feedback for students
  lostDetectionGracePeriod: 500 // 0.5 seconds
}

export class ReadinessValidator {
  private config: ValidatorConfig
  private detectionTimers: Map<string, NodeJS.Timeout>
  private lostDetectionTimers: Map<string, NodeJS.Timeout>
  private currentState: ReadinessState
  private callbacks: Map<string, (status: ReadinessStatus) => void>

  constructor(config: Partial<ValidatorConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
    this.detectionTimers = new Map()
    this.lostDetectionTimers = new Map()
    this.currentState = {
      shoulder: 'detecting',
      face: 'detecting',
      hand: 'detecting',
      leg: 'detecting'
    }
    this.callbacks = new Map()
  }

  update(detection: BodyPartDetection): void {
    console.log('[ReadinessValidator] update called with:', JSON.stringify(detection, null, 2))
    this.updateShoulder(detection.leftShoulder && detection.rightShoulder)
    this.updateFace(detection.face)
    this.updateHand(detection.leftHand && detection.rightHand)
    this.updateLeg(detection.leftLeg && detection.rightLeg)
    console.log('[ReadinessValidator] Current state after update:', JSON.stringify(this.currentState, null, 2))
  }

  private updateShoulder(detected: boolean): void {
    this.updatePart('shoulder', detected)
  }

  private updateFace(detected: boolean): void {
    this.updatePart('face', detected)
  }

  private updateHand(detected: boolean): void {
    this.updatePart('hand', detected)
  }

  private updateLeg(detected: boolean): void {
    this.updatePart('leg', detected)
  }

  private updatePart(part: keyof ReadinessState, detected: boolean): void {
    const currentStatus = this.currentState[part]
    const timerKey = part

    // Clear any existing timers for this part
    this.clearTimers(timerKey)

    if (detected) {
      if (currentStatus === 'not-ready' || currentStatus === 'detecting') {
        // Start or continue detection timer
        this.currentState[part] = 'detecting'
        this.notifyChange(part, 'detecting')

        const timer = setTimeout(() => {
          this.currentState[part] = 'ready'
          this.notifyChange(part, 'ready')
        }, this.config.requiredDetectionTime)

        this.detectionTimers.set(timerKey, timer)
      }
      // If already ready, stay ready
    } else {
      if (currentStatus === 'ready' || currentStatus === 'detecting') {
        // Start grace period timer before marking as not-ready
        const timer = setTimeout(() => {
          this.currentState[part] = 'not-ready'
          this.notifyChange(part, 'not-ready')
        }, this.config.lostDetectionGracePeriod)

        this.lostDetectionTimers.set(timerKey, timer)
      }
      // If already not-ready, stay not-ready
    }
  }

  private clearTimers(key: string): void {
    const detectionTimer = this.detectionTimers.get(key)
    if (detectionTimer) {
      clearTimeout(detectionTimer)
      this.detectionTimers.delete(key)
    }

    const lostDetectionTimer = this.lostDetectionTimers.get(key)
    if (lostDetectionTimer) {
      clearTimeout(lostDetectionTimer)
      this.lostDetectionTimers.delete(key)
    }
  }

  private notifyChange(part: keyof ReadinessState, status: ReadinessStatus): void {
    const callback = this.callbacks.get(part)
    if (callback) {
      callback(status)
    }
  }

  onStatusChange(part: keyof ReadinessState, callback: (status: ReadinessStatus) => void): void {
    this.callbacks.set(part, callback)
  }

  getStatus(part: keyof ReadinessState): ReadinessStatus {
    return this.currentState[part]
  }

  getAllReady(): boolean {
    return (
      this.currentState.shoulder === 'ready' &&
      this.currentState.face === 'ready' &&
      this.currentState.hand === 'ready' &&
      this.currentState.leg === 'ready'
    )
  }

  reset(): void {
    // Clear all timers
    this.detectionTimers.forEach(timer => clearTimeout(timer))
    this.detectionTimers.clear()

    this.lostDetectionTimers.forEach(timer => clearTimeout(timer))
    this.lostDetectionTimers.clear()

    // Reset state
    this.currentState = {
      shoulder: 'not-ready',
      face: 'not-ready',
      hand: 'not-ready',
      leg: 'not-ready'
    }

    // Notify callbacks of reset
    Object.keys(this.currentState).forEach(part => {
      this.notifyChange(part as keyof ReadinessState, 'not-ready')
    })
  }

  cleanup(): void {
    this.reset()
    this.callbacks.clear()
  }
}

let readinessValidatorInstance: ReadinessValidator | null = null

export function getReadinessValidator(config?: Partial<ValidatorConfig>): ReadinessValidator {
  if (!readinessValidatorInstance) {
    readinessValidatorInstance = new ReadinessValidator(config)
  }
  return readinessValidatorInstance
}

export function cleanupReadinessValidator(): void {
  if (readinessValidatorInstance) {
    readinessValidatorInstance.cleanup()
    readinessValidatorInstance = null
  }
}
