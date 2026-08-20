export type CameraStatus = 'idle' | 'requesting' | 'active' | 'denied' | 'error'

export interface CameraState {
  status: CameraStatus
  stream: MediaStream | null
  error: string | null
}

export class CameraManager {
  private stream: MediaStream | null = null
  private videoElements: HTMLVideoElement[] = []

  async requestPermission(): Promise<CameraState> {
    console.log('[CameraManager] Requesting camera permission...')
    try {
      console.log('[CameraManager] Calling getUserMedia...')
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        }
      })
      console.log('[CameraManager] Camera permission granted, stream received:', stream.id)
      console.log('[CameraManager] Stream tracks:', stream.getTracks().length)
      
      this.stream = stream
      return {
        status: 'active',
        stream,
        error: null
      }
    } catch (error) {
      console.error('[CameraManager] Camera permission denied:', error)
      const errorMessage = error instanceof Error ? error.message : 'Camera permission denied'
      return {
        status: 'denied',
        stream: null,
        error: errorMessage
      }
    }
  }

  attachToVideo(videoElement: HTMLVideoElement): void {
    console.log('[CameraManager] Attaching stream to video element:', videoElement.tagName)
    this.videoElements.push(videoElement)
    if (this.stream) {
      videoElement.srcObject = this.stream
      console.log('[CameraManager] Stream attached to video element, srcObject:', !!videoElement.srcObject)
    } else {
      console.error('[CameraManager] No stream available to attach')
    }
  }

  async startVideo(): Promise<void> {
    console.log('[CameraManager] Starting video playback for', this.videoElements.length, 'elements')
    if (this.videoElements.length === 0 || !this.stream) {
      console.error('[CameraManager] Camera not initialized - no video elements or stream')
      throw new Error('Camera not initialized')
    }
    
    // Start all attached video elements
    for (const videoElement of this.videoElements) {
      console.log('[CameraManager] Calling play() on video element, readyState:', videoElement.readyState)
      try {
        await videoElement.play()
        console.log('[CameraManager] Video element playing successfully, paused:', videoElement.paused)
      } catch (error) {
        console.error('[CameraManager] Failed to play video element:', error)
        throw error
      }
    }
    console.log('[CameraManager] All video elements started')
  }

  stop(): void {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop())
      this.stream = null
    }
    
    // Clear all video elements
    for (const videoElement of this.videoElements) {
      videoElement.srcObject = null
    }
    this.videoElements = []
  }

  getStream(): MediaStream | null {
    return this.stream
  }

  getVideoElements(): HTMLVideoElement[] {
    return this.videoElements
  }
}

let cameraManagerInstance: CameraManager | null = null

export function getCameraManager(): CameraManager {
  if (!cameraManagerInstance) {
    cameraManagerInstance = new CameraManager()
  }
  return cameraManagerInstance
}

export function cleanupCameraManager(): void {
  if (cameraManagerInstance) {
    cameraManagerInstance.stop()
    cameraManagerInstance = null
  }
}
