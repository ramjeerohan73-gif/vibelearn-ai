import { Pose } from '@mediapipe/pose'

export interface BodyPartDetection {
  face: boolean
  leftShoulder: boolean
  rightShoulder: boolean
  leftHand: boolean
  rightHand: boolean
  leftLeg: boolean
  rightLeg: boolean
}

export interface BodyLanguageMetrics {
  eyeContact: {
    facingCamera: boolean
    lookingLeft: boolean
    lookingRight: boolean
    lookingDown: boolean
    lookingAway: boolean
    cameraFacingTime: number
    totalFrames: number
    eyeContactPercentage: number
    audienceFocusPercentage: number
  }
  handMovement: {
    leftWristPosition: { x: number; y: number } | null
    rightWristPosition: { x: number; y: number } | null
    totalMovementDistance: number
    movementFrequency: number
    averageMovementSpeed: number
    handsHiddenFrames: number
    handsVisibleFrames: number
    handsVisiblePercentage: number
    gestureSymmetry: number
    gestureCount: number
    gestureDuration: number
    naturalMovement: boolean
    excessiveMovement: boolean
  }
  posture: {
    leftShoulderPosition: { x: number; y: number } | null
    rightShoulderPosition: { x: number; y: number } | null
    headPosition: { x: number; y: number } | null
    leftHipPosition: { x: number; y: number } | null
    rightHipPosition: { x: number; y: number } | null
    leaningLeft: boolean
    leaningRight: boolean
    slouching: boolean
    postureStability: number
    shoulderAlignment: number
    hipAlignment: number
    bodyTilt: number
    excessiveSwaying: boolean
  }
  facialStability: {
    faceVisibleFrames: number
    faceVisiblePercentage: number
    headShaking: boolean
    excessiveHeadMovement: boolean
    headMovementVariance: number
  }
  standingStability: {
    excessiveBodyMovement: boolean
    pacing: boolean
    unstablePosture: boolean
    bodyMovementVariance: number
  }
  confidence: number
}

export interface DetectionResult {
  detected: BodyPartDetection
  confidence: number
  bodyLanguage?: BodyLanguageMetrics
}

export interface TimelineEntry {
  timestamp: number
  confidence: number
  eyeContact: number
  posture: number
  handMovement: number
}

export class PoseDetector {
  private pose: Pose | null = null
  private isInitialized = false
  private movementHistory: Array<{ x: number; y: number; timestamp: number }> = []
  private lastMovementCheck = 0
  private hasNaturalMovement = false
  
  // Body language tracking state
  private eyeContactTracking = {
    cameraFacingTime: 0,
    totalFrames: 0,
    facingCamera: false,
    lookingAwayTime: 0,
    lookingDownTime: 0,
    lookingLeftTime: 0,
    lookingRightTime: 0
  }
  
  private handTracking: {
    leftWristHistory: Array<{ x: number; y: number; timestamp: number }>
    rightWristHistory: Array<{ x: number; y: number; timestamp: number }>
    totalMovementDistance: number
    handsHiddenFrames: number
    handsVisibleFrames: number
    lastPositions: { left: { x: number; y: number } | null; right: { x: number; y: number } | null }
    gestureCount: number
    gestureStartTime: number | null
    totalGestureDuration: number
  } = {
    leftWristHistory: [],
    rightWristHistory: [],
    totalMovementDistance: 0,
    handsHiddenFrames: 0,
    handsVisibleFrames: 0,
    lastPositions: { left: null as { x: number; y: number } | null, right: null as { x: number; y: number } | null },
    gestureCount: 0,
    gestureStartTime: null,
    totalGestureDuration: 0
  }
  
  private postureTracking: {
    shoulderHistory: Array<{ leftX: number; rightX: number; timestamp: number }>
    headHistory: Array<{ x: number; y: number; timestamp: number }>
    hipHistory: Array<{ leftX: number; rightX: number; timestamp: number }>
    bodyCenterHistory: Array<{ x: number; y: number; timestamp: number }>
    lastPositions: {
      leftShoulder: { x: number; y: number } | null
      rightShoulder: { x: number; y: number } | null
      head: { x: number; y: number } | null
      leftHip: { x: number; y: number } | null
      rightHip: { x: number; y: number } | null
    }
  } = {
    shoulderHistory: [],
    headHistory: [],
    hipHistory: [],
    bodyCenterHistory: [],
    lastPositions: {
      leftShoulder: null as { x: number; y: number } | null,
      rightShoulder: null as { x: number; y: number } | null,
      head: null as { x: number; y: number } | null,
      leftHip: null as { x: number; y: number } | null,
      rightHip: null as { x: number; y: number } | null
    }
  }
  
  private facialStabilityTracking = {
    faceVisibleFrames: 0,
    headMovementHistory: Array<{ x: number; y: number; timestamp: number }>(),
    headShakingDetected: false
  }
  
  private standingStabilityTracking = {
    bodyMovementHistory: Array<{ x: number; y: number; timestamp: number }>(),
    pacingDetected: false
  }
  
  private confidenceHistory: Array<{ timestamp: number; confidence: number }> = []
  private timeline: TimelineEntry[] = []
  private lastTimelineUpdate = 0

  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return
    }

    const pose = new Pose({
      locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`
      }
    })

    pose.setOptions({
      modelComplexity: 1,
      smoothLandmarks: true,
      enableSegmentation: false,
      smoothSegmentation: false,
      minDetectionConfidence: 0.2,
      minTrackingConfidence: 0.2
    })

    await pose.initialize()
    
    pose.onResults((results) => {
      console.log('[PoseDetector] onResults callback fired, poseLandmarks:', results.poseLandmarks?.length || 0)
      
      if (results.poseLandmarks && results.poseLandmarks.length > 0) {
        console.log('[PoseDetector] Landmark[0] structure:', JSON.stringify(results.poseLandmarks[0], null, 2))
        console.log('[PoseDetector] Landmark[0] keys:', Object.keys(results.poseLandmarks[0]))
        console.log('[PoseDetector] Landmark[0] has visibility:', 'visibility' in results.poseLandmarks[0])
        console.log('[PoseDetector] Landmark[0] visibility value:', results.poseLandmarks[0].visibility)
      }
      
      if (this.onResultsCallback) {
        this.onResultsCallback(results)
      }
    })
    
    this.pose = pose
    this.isInitialized = true
    console.log('[PoseDetector] Initialized successfully')
  }

  private onResultsCallback: ((results: any) => void) | null = null

  onResults(callback: (results: any) => void): void {
    this.onResultsCallback = callback
    console.log('[PoseDetector] onResults callback registered')
  }

  detect(landmarks: any[]): DetectionResult {
    console.log('[PoseDetector] detect called with landmarks:', landmarks?.length || 0)
    
    if (!landmarks || landmarks.length === 0) {
      console.log('[PoseDetector] No landmarks detected')
      return {
        detected: {
          face: false,
          leftShoulder: false,
          rightShoulder: false,
          leftHand: false,
          rightHand: false,
          leftLeg: false,
          rightLeg: false
        },
        confidence: 0
      }
    }

    // Log complete landmark structure for first few frames
    console.log('[PoseDetector] Landmark structure sample:', JSON.stringify({
      nose: landmarks[0],
      leftShoulder: landmarks[11],
      rightShoulder: landmarks[12],
      leftWrist: landmarks[15],
      rightWrist: landmarks[16],
      leftHip: landmarks[23],
      rightHip: landmarks[24],
      leftAnkle: landmarks[27],
      rightAnkle: landmarks[28]
    }, null, 2))

    // Track natural movement for anti-dummy validation
    this.trackMovement(landmarks)
    
    // Track body language metrics
    this.trackBodyLanguage(landmarks)
    
    // Update timeline every second
    this.updateTimeline()

    const detection: BodyPartDetection = {
      face: this.isFaceDetected(landmarks),
      leftShoulder: this.isLeftShoulderDetected(landmarks),
      rightShoulder: this.isRightShoulderDetected(landmarks),
      leftHand: this.isLeftHandDetected(landmarks),
      rightHand: this.isRightHandDetected(landmarks),
      leftLeg: this.isLeftLegDetected(landmarks),
      rightLeg: this.isRightLegDetected(landmarks)
    }

    console.log('[PoseDetector] Complete detection result:', JSON.stringify(detection, null, 2))
    const confidence = this.calculateConfidence(detection, landmarks)
    console.log('[PoseDetector] Confidence:', confidence)

    return {
      detected: detection,
      confidence,
      bodyLanguage: this.getBodyLanguageMetrics()
    }
  }

  private isFaceDetected(landmarks: any[]): boolean {
    // Face is detected if nose and eyes are visible with good confidence
    const nose = landmarks[0]
    const leftEye = landmarks[1]
    const rightEye = landmarks[2]

    // Lowered threshold for student-friendly detection
    const detected = (
      nose &&
      leftEye &&
      rightEye &&
      nose.visibility > 0.15 &&
      leftEye.visibility > 0.15 &&
      rightEye.visibility > 0.15
    )
    
    console.log('[PoseDetector] Face detection - nose visibility:', nose?.visibility, 'leftEye:', leftEye?.visibility, 'rightEye:', rightEye?.visibility, 'detected:', detected)
    return detected
  }

  private isLeftShoulderDetected(landmarks: any[]): boolean {
    const leftShoulder = landmarks[11]
    // Lowered threshold for student-friendly detection
    const detected = leftShoulder && leftShoulder.visibility > 0.15
    console.log('[PoseDetector] Left shoulder visibility:', leftShoulder?.visibility, 'detected:', detected)
    return detected
  }

  private isRightShoulderDetected(landmarks: any[]): boolean {
    const rightShoulder = landmarks[12]
    // Lowered threshold for student-friendly detection
    const detected = rightShoulder && rightShoulder.visibility > 0.15
    console.log('[PoseDetector] Right shoulder visibility:', rightShoulder?.visibility, 'detected:', detected)
    return detected
  }

  private isLeftHandDetected(landmarks: any[]): boolean {
    const leftWrist = landmarks[15]
    // Lowered threshold for student-friendly detection
    const detected = leftWrist && leftWrist.visibility > 0.15
    console.log('[PoseDetector] Left wrist visibility:', leftWrist?.visibility, 'detected:', detected)
    return detected
  }

  private isRightHandDetected(landmarks: any[]): boolean {
    const rightWrist = landmarks[16]
    // Lowered threshold for student-friendly detection
    const detected = rightWrist && rightWrist.visibility > 0.15
    console.log('[PoseDetector] Right wrist visibility:', rightWrist?.visibility, 'detected:', detected)
    return detected
  }

  private isLeftLegDetected(landmarks: any[]): boolean {
    const leftHip = landmarks[23]
    // Use hip instead of ankle for upper-body-friendly detection
    const detected = leftHip && leftHip.visibility > 0.15
    console.log('[PoseDetector] Left hip visibility:', leftHip?.visibility, 'detected:', detected)
    return detected
  }

  private isRightLegDetected(landmarks: any[]): boolean {
    const rightHip = landmarks[24]
    // Use hip instead of ankle for upper-body-friendly detection
    const detected = rightHip && rightHip.visibility > 0.15
    console.log('[PoseDetector] Right hip visibility:', rightHip?.visibility, 'detected:', detected)
    return detected
  }
  
  private trackBodyLanguage(landmarks: any[]): void {
    const now = Date.now()
    
    // Track eye contact using nose and eye positions
    this.calculateEyeContact(landmarks)
    
    // Track hand movement using wrist positions
    this.calculateHandMovement(landmarks, now)
    
    // Track posture using shoulders, head, and hips
    this.calculatePosture(landmarks, now)
  }
  
  private calculateEyeContact(landmarks: any[]): void {
    // MediaPipe landmarks for face: 0=nose, 1=leftEye, 2=rightEye, 3=leftEar, 4=rightEar
    const nose = landmarks[0]
    const leftEye = landmarks[1]
    const rightEye = landmarks[2]
    
    if (!nose || !leftEye || !rightEye) {
      this.eyeContactTracking.facingCamera = false
      this.eyeContactTracking.totalFrames++
      return
    }
    
    // Calculate face direction using eye positions relative to nose
    const eyeMidpointX = (leftEye.x + rightEye.x) / 2
    const eyeMidpointY = (leftEye.y + rightEye.y) / 2
    
    const horizontalOffset = eyeMidpointX - nose.x
    const verticalOffset = eyeMidpointY - nose.y
    
    // Thresholds for determining direction
    const FACING_THRESHOLD = 0.05
    const DOWN_THRESHOLD = 0.08
    const AWAY_THRESHOLD = 0.15
    
    this.eyeContactTracking.facingCamera = Math.abs(horizontalOffset) < FACING_THRESHOLD && Math.abs(verticalOffset) < FACING_THRESHOLD
    
    if (this.eyeContactTracking.facingCamera) {
      this.eyeContactTracking.cameraFacingTime++
    } else {
      // Track specific directions
      if (Math.abs(horizontalOffset) > AWAY_THRESHOLD) {
        this.eyeContactTracking.lookingAwayTime++
      } else if (horizontalOffset > FACING_THRESHOLD) {
        this.eyeContactTracking.lookingRightTime++
      } else if (horizontalOffset < -FACING_THRESHOLD) {
        this.eyeContactTracking.lookingLeftTime++
      }
      
      if (verticalOffset > DOWN_THRESHOLD) {
        this.eyeContactTracking.lookingDownTime++
      }
    }
    
    this.eyeContactTracking.totalFrames++
  }
  
  private calculateHandMovement(landmarks: any[], now: number): void {
    // MediaPipe landmarks: 15=leftWrist, 16=rightWrist
    const leftWrist = landmarks[15]
    const rightWrist = landmarks[16]
    
    // Check if hands are visible
    const leftVisible = leftWrist && leftWrist.visibility > 0.15
    const rightVisible = rightWrist && rightWrist.visibility > 0.15
    
    if (leftVisible || rightVisible) {
      this.handTracking.handsVisibleFrames++
    } else {
      this.handTracking.handsHiddenFrames++
    }
    
    // Track left wrist movement
    if (leftVisible && leftWrist) {
      const currentPos = { x: leftWrist.x, y: leftWrist.y }
      
      if (this.handTracking.lastPositions.left) {
        const distance = Math.sqrt(
          Math.pow(currentPos.x - this.handTracking.lastPositions.left.x, 2) +
          Math.pow(currentPos.y - this.handTracking.lastPositions.left.y, 2)
        )
        this.handTracking.totalMovementDistance += distance
        
        // Detect gesture start (significant movement)
        if (distance > 0.02 && !this.handTracking.gestureStartTime) {
          this.handTracking.gestureStartTime = now
          this.handTracking.gestureCount++
        }
        
        // Track gesture duration
        if (this.handTracking.gestureStartTime && distance > 0.01) {
          this.handTracking.totalGestureDuration += (now - this.handTracking.gestureStartTime) / 1000
          this.handTracking.gestureStartTime = now
        }
      }
      
      this.handTracking.lastPositions.left = currentPos
      this.handTracking.leftWristHistory.push({ ...currentPos, timestamp: now })
      
      // Keep only last 5 seconds
      this.handTracking.leftWristHistory = this.handTracking.leftWristHistory.filter(
        m => now - m.timestamp < 5000
      )
    }
    
    // Track right wrist movement
    if (rightVisible && rightWrist) {
      const currentPos = { x: rightWrist.x, y: rightWrist.y }
      
      if (this.handTracking.lastPositions.right) {
        const distance = Math.sqrt(
          Math.pow(currentPos.x - this.handTracking.lastPositions.right.x, 2) +
          Math.pow(currentPos.y - this.handTracking.lastPositions.right.y, 2)
        )
        this.handTracking.totalMovementDistance += distance
        
        // Detect gesture start (significant movement)
        if (distance > 0.02 && !this.handTracking.gestureStartTime) {
          this.handTracking.gestureStartTime = now
          this.handTracking.gestureCount++
        }
        
        // Track gesture duration
        if (this.handTracking.gestureStartTime && distance > 0.01) {
          this.handTracking.totalGestureDuration += (now - this.handTracking.gestureStartTime) / 1000
          this.handTracking.gestureStartTime = now
        }
      }
      
      this.handTracking.lastPositions.right = currentPos
      this.handTracking.rightWristHistory.push({ ...currentPos, timestamp: now })
      
      // Keep only last 5 seconds
      this.handTracking.rightWristHistory = this.handTracking.rightWristHistory.filter(
        m => now - m.timestamp < 5000
      )
    }
    
    // Reset gesture start if no movement
    if (this.handTracking.gestureStartTime && now - this.handTracking.gestureStartTime > 2000) {
      this.handTracking.gestureStartTime = null
    }
  }
  
  private calculatePosture(landmarks: any[], now: number): void {
    // MediaPipe landmarks: 11=leftShoulder, 12=rightShoulder, 0=nose (head), 23=leftHip, 24=rightHip
    const leftShoulder = landmarks[11]
    const rightShoulder = landmarks[12]
    const nose = landmarks[0]
    const leftHip = landmarks[23]
    const rightHip = landmarks[24]
    
    // Track facial stability
    if (nose && nose.visibility > 0.15) {
      this.facialStabilityTracking.faceVisibleFrames++
      this.facialStabilityTracking.headMovementHistory.push({ x: nose.x, y: nose.y, timestamp: now })
      this.facialStabilityTracking.headMovementHistory = this.facialStabilityTracking.headMovementHistory.filter(
        m => now - m.timestamp < 5000
      )
    }
    
    // Track body center for standing stability
    if (leftShoulder && leftShoulder.visibility > 0.15 && leftHip && leftHip.visibility > 0.15) {
      const bodyCenterX = (leftShoulder.x + leftHip.x) / 2
      const bodyCenterY = (leftShoulder.y + leftHip.y) / 2
      this.standingStabilityTracking.bodyMovementHistory.push({ x: bodyCenterX, y: bodyCenterY, timestamp: now })
      this.standingStabilityTracking.bodyMovementHistory = this.standingStabilityTracking.bodyMovementHistory.filter(
        m => now - m.timestamp < 10000 // Keep 10 seconds for pacing detection
      )
    }
    
    if (leftShoulder && leftShoulder.visibility > 0.15) {
      this.postureTracking.lastPositions.leftShoulder = { x: leftShoulder.x, y: leftShoulder.y }
      this.postureTracking.shoulderHistory.push({
        leftX: leftShoulder.x,
        rightX: rightShoulder?.x || 0,
        timestamp: now
      })
      this.postureTracking.shoulderHistory = this.postureTracking.shoulderHistory.filter(
        m => now - m.timestamp < 5000
      )
    }
    
    if (rightShoulder && rightShoulder.visibility > 0.15) {
      this.postureTracking.lastPositions.rightShoulder = { x: rightShoulder.x, y: rightShoulder.y }
    }
    
    if (nose && nose.visibility > 0.15) {
      this.postureTracking.lastPositions.head = { x: nose.x, y: nose.y }
      this.postureTracking.headHistory.push({ x: nose.x, y: nose.y, timestamp: now })
      this.postureTracking.headHistory = this.postureTracking.headHistory.filter(
        m => now - m.timestamp < 5000
      )
    }
    
    if (leftHip && leftHip.visibility > 0.15) {
      this.postureTracking.lastPositions.leftHip = { x: leftHip.x, y: leftHip.y }
      this.postureTracking.hipHistory.push({
        leftX: leftHip.x,
        rightX: rightHip?.x || 0,
        timestamp: now
      })
      this.postureTracking.hipHistory = this.postureTracking.hipHistory.filter(
        m => now - m.timestamp < 5000
      )
    }
    
    if (rightHip && rightHip.visibility > 0.15) {
      this.postureTracking.lastPositions.rightHip = { x: rightHip.x, y: rightHip.y }
    }
  }
  
  private getBodyLanguageMetrics(): BodyLanguageMetrics {
    const totalFrames = this.eyeContactTracking.totalFrames
    
    // Eye contact metrics
    const eyeContactPercentage = totalFrames > 0
      ? (this.eyeContactTracking.cameraFacingTime / totalFrames) * 100
      : 0
    
    const audienceFocusPercentage = totalFrames > 0
      ? ((totalFrames - this.eyeContactTracking.lookingAwayTime) / totalFrames) * 100
      : 0
    
    // Hand movement metrics
    const movementFrequency = totalFrames > 0 
      ? (this.handTracking.leftWristHistory.length + this.handTracking.rightWristHistory.length) / totalFrames
      : 0
    
    const avgSpeed = this.handTracking.totalMovementDistance > 0 && totalFrames > 0
      ? this.handTracking.totalMovementDistance / (totalFrames / 10)
      : 0
    
    const handsVisiblePercentage = totalFrames > 0
      ? (this.handTracking.handsVisibleFrames / totalFrames) * 100
      : 0
    
    // Calculate gesture symmetry (correlation between left and right hand movement)
    const gestureSymmetry = this.calculateGestureSymmetry()
    
    // Determine if movement is natural or excessive
    const naturalMovement = movementFrequency > 0.1 && movementFrequency < 0.8
    const excessiveMovement = movementFrequency >= 0.8
    
    // Calculate posture stability
    const shoulderStability = this.calculateStability(
      this.postureTracking.shoulderHistory.map(s => s.leftX)
    )
    const headStability = this.calculateStability(
      this.postureTracking.headHistory.map(h => h.x)
    )
    const hipStability = this.calculateStability(
      this.postureTracking.hipHistory.map(h => h.leftX)
    )
    const postureStability = (shoulderStability + headStability + hipStability) / 3
    
    // Calculate shoulder and hip alignment
    const shoulderAlignment = this.calculateAlignment(
      this.postureTracking.shoulderHistory.map(s => s.leftX),
      this.postureTracking.shoulderHistory.map(s => s.rightX)
    )
    const hipAlignment = this.calculateAlignment(
      this.postureTracking.hipHistory.map(h => h.leftX),
      this.postureTracking.hipHistory.map(h => h.rightX)
    )
    
    // Calculate body tilt
    const bodyTilt = this.calculateBodyTilt()
    
    // Determine leaning direction
    const leaningLeft = this.postureTracking.lastPositions.leftShoulder && 
                       this.postureTracking.lastPositions.rightShoulder &&
                       this.postureTracking.lastPositions.leftShoulder.x < this.postureTracking.lastPositions.rightShoulder.x - 0.1
    
    const leaningRight = this.postureTracking.lastPositions.leftShoulder && 
                        this.postureTracking.lastPositions.rightShoulder &&
                        this.postureTracking.lastPositions.rightShoulder.x < this.postureTracking.lastPositions.leftShoulder.x - 0.1
    
    // Determine slouching
    const slouching = this.postureTracking.lastPositions.head && 
                     this.postureTracking.lastPositions.leftShoulder &&
                     this.postureTracking.lastPositions.head.y > this.postureTracking.lastPositions.leftShoulder.y + 0.1
    
    // Detect excessive swaying
    const excessiveSwaying = this.detectExcessiveSwaying()
    
    // Facial stability metrics
    const faceVisiblePercentage = totalFrames > 0
      ? (this.facialStabilityTracking.faceVisibleFrames / totalFrames) * 100
      : 0
    
    const headMovementVariance = this.calculateVariance(
      this.facialStabilityTracking.headMovementHistory.map(h => h.x)
    )
    const headShaking = headMovementVariance > 0.01
    const excessiveHeadMovement = headMovementVariance > 0.05
    
    // Standing stability metrics
    const bodyMovementVariance = this.calculateVariance(
      this.standingStabilityTracking.bodyMovementHistory.map(b => b.x)
    )
    const pacing = this.detectPacing()
    const excessiveBodyMovement = bodyMovementVariance > 0.03
    const unstablePosture = bodyMovementVariance > 0.05
    
    // Calculate confidence from real measurements
    const confidence = this.calculateConfidenceFromBodyLanguage(
      eyeContactPercentage,
      postureStability,
      movementFrequency,
      naturalMovement
    )
    
    return {
      eyeContact: {
        facingCamera: this.eyeContactTracking.facingCamera,
        lookingLeft: this.eyeContactTracking.lookingLeftTime > 0,
        lookingRight: this.eyeContactTracking.lookingRightTime > 0,
        lookingDown: this.eyeContactTracking.lookingDownTime > 0,
        lookingAway: this.eyeContactTracking.lookingAwayTime > 0,
        cameraFacingTime: this.eyeContactTracking.cameraFacingTime,
        totalFrames: totalFrames,
        eyeContactPercentage,
        audienceFocusPercentage
      },
      handMovement: {
        leftWristPosition: this.handTracking.lastPositions.left,
        rightWristPosition: this.handTracking.lastPositions.right,
        totalMovementDistance: this.handTracking.totalMovementDistance,
        movementFrequency,
        averageMovementSpeed: avgSpeed,
        handsHiddenFrames: this.handTracking.handsHiddenFrames,
        handsVisibleFrames: this.handTracking.handsVisibleFrames,
        handsVisiblePercentage,
        gestureSymmetry,
        gestureCount: this.handTracking.gestureCount,
        gestureDuration: this.handTracking.totalGestureDuration,
        naturalMovement,
        excessiveMovement
      },
      posture: {
        leftShoulderPosition: this.postureTracking.lastPositions.leftShoulder,
        rightShoulderPosition: this.postureTracking.lastPositions.rightShoulder,
        headPosition: this.postureTracking.lastPositions.head,
        leftHipPosition: this.postureTracking.lastPositions.leftHip,
        rightHipPosition: this.postureTracking.lastPositions.rightHip,
        leaningLeft,
        leaningRight,
        slouching,
        postureStability: postureStability * 100,
        shoulderAlignment: shoulderAlignment * 100,
        hipAlignment: hipAlignment * 100,
        bodyTilt: bodyTilt * 100,
        excessiveSwaying
      },
      facialStability: {
        faceVisibleFrames: this.facialStabilityTracking.faceVisibleFrames,
        faceVisiblePercentage,
        headShaking,
        excessiveHeadMovement,
        headMovementVariance
      },
      standingStability: {
        excessiveBodyMovement,
        pacing,
        unstablePosture,
        bodyMovementVariance
      },
      confidence
    }
  }
  
  private calculateGestureSymmetry(): number {
    if (this.handTracking.leftWristHistory.length < 2 || this.handTracking.rightWristHistory.length < 2) {
      return 0
    }
    
    // Calculate correlation between left and right hand movements
    const minLength = Math.min(this.handTracking.leftWristHistory.length, this.handTracking.rightWristHistory.length)
    let correlationSum = 0
    
    for (let i = 1; i < minLength; i++) {
      const leftDelta = Math.abs(this.handTracking.leftWristHistory[i].x - this.handTracking.leftWristHistory[i-1].x)
      const rightDelta = Math.abs(this.handTracking.rightWristHistory[i].x - this.handTracking.rightWristHistory[i-1].x)
      
      // Symmetry is high when both hands move similarly
      const similarity = 1 - Math.abs(leftDelta - rightDelta) / Math.max(leftDelta, rightDelta, 0.01)
      correlationSum += similarity
    }
    
    return correlationSum / (minLength - 1)
  }
  
  private calculateAlignment(leftValues: number[], rightValues: number[]): number {
    if (leftValues.length < 2 || rightValues.length < 2) return 1
    
    // Calculate how well left and right sides are aligned horizontally
    const minLength = Math.min(leftValues.length, rightValues.length)
    let alignmentSum = 0
    
    for (let i = 0; i < minLength; i++) {
      const horizontalDiff = Math.abs(leftValues[i] - rightValues[i])
      // Lower difference = better alignment
      const alignment = Math.max(0, 1 - horizontalDiff * 10)
      alignmentSum += alignment
    }
    
    return alignmentSum / minLength
  }
  
  private calculateBodyTilt(): number {
    if (!this.postureTracking.lastPositions.leftShoulder || !this.postureTracking.lastPositions.rightShoulder) {
      return 0
    }
    
    // Calculate tilt based on shoulder difference
    const shoulderDiff = this.postureTracking.lastPositions.rightShoulder.x - this.postureTracking.lastPositions.leftShoulder.x
    const shoulderCenter = (this.postureTracking.lastPositions.leftShoulder.x + this.postureTracking.lastPositions.rightShoulder.x) / 2
    
    // Tilt is the deviation from center
    return Math.abs(shoulderCenter - 0.5) * 2 // Normalize to 0-1 range
  }
  
  private detectExcessiveSwaying(): boolean {
    if (this.postureTracking.bodyCenterHistory.length < 10) return false
    
    const variance = this.calculateVariance(
      this.postureTracking.bodyCenterHistory.map(b => b.x)
    )
    
    return variance > 0.02
  }
  
  private detectPacing(): boolean {
    if (this.standingStabilityTracking.bodyMovementHistory.length < 20) return false
    
    // Detect pacing by checking for consistent directional movement
    const movements = this.standingStabilityTracking.bodyMovementHistory
    let directionChanges = 0
    
    for (let i = 2; i < movements.length; i++) {
      const prevDelta = movements[i-1].x - movements[i-2].x
      const currDelta = movements[i].x - movements[i-1].x
      
      if (Math.sign(prevDelta) !== Math.sign(currDelta) && Math.abs(currDelta) > 0.01) {
        directionChanges++
      }
    }
    
    // Pacing detected if there are frequent direction changes with significant movement
    return directionChanges > movements.length / 3
  }
  
  private calculateStability(values: number[]): number {
    if (values.length < 2) return 1
    
    const variance = this.calculateVariance(values)
    // Lower variance = higher stability
    const stability = Math.max(0, 1 - variance * 100)
    return stability
  }
  
  private calculateConfidenceFromBodyLanguage(
    eyeContact: number,
    postureStability: number,
    movementFrequency: number,
    naturalMovement: boolean
  ): number {
    // Weight the factors
    const eyeContactWeight = 0.4
    const postureWeight = 0.3
    const movementWeight = 0.3
    
    const eyeScore = eyeContact / 100
    const postureScore = postureStability
    const movementScore = naturalMovement ? 1 : (movementFrequency > 0 ? 0.5 : 0.3)
    
    const confidence = (eyeScore * eyeContactWeight) + 
                      (postureScore * postureWeight) + 
                      (movementScore * movementWeight)
    
    return Math.round(confidence * 100)
  }
  
  private updateTimeline(): void {
    const now = Date.now()
    
    // Update every second
    if (now - this.lastTimelineUpdate < 1000) return
    
    this.lastTimelineUpdate = now
    
    const metrics = this.getBodyLanguageMetrics()
    
    this.timeline.push({
      timestamp: now,
      confidence: metrics.confidence,
      eyeContact: metrics.eyeContact.eyeContactPercentage,
      posture: metrics.posture.postureStability,
      handMovement: metrics.handMovement.movementFrequency * 100
    })
    
    // Keep confidence history
    this.confidenceHistory.push({
      timestamp: now,
      confidence: metrics.confidence
    })
    
    // Keep only last 5 minutes of timeline
    this.timeline = this.timeline.filter(t => now - t.timestamp < 300000)
    this.confidenceHistory = this.confidenceHistory.filter(c => now - c.timestamp < 300000)
  }
  
  getTimeline(): TimelineEntry[] {
    return this.timeline
  }
  
  getConfidenceHistory(): Array<{ timestamp: number; confidence: number }> {
    return this.confidenceHistory
  }
  
  getCurrentBodyLanguageMetrics(): BodyLanguageMetrics | null {
    if (this.eyeContactTracking.totalFrames === 0) return null
    return this.getBodyLanguageMetrics()
  }

  private trackMovement(landmarks: any[]): void {
    const now = Date.now()
    
    // Track nose position as a reference point
    const nose = landmarks[0]
    if (nose && nose.visibility > 0.15) {
      this.movementHistory.push({
        x: nose.x,
        y: nose.y,
        timestamp: now
      })
      
      // Keep only last 3 seconds of history
      this.movementHistory = this.movementHistory.filter(
        m => now - m.timestamp < 3000
      )
      
      // Check for natural movement every 500ms
      if (now - this.lastMovementCheck > 500 && this.movementHistory.length > 10) {
        this.hasNaturalMovement = this.detectNaturalMovement()
        this.lastMovementCheck = now
        console.log('[PoseDetector] Natural movement detected:', this.hasNaturalMovement)
      }
    }
  }
  
  private detectNaturalMovement(): boolean {
    if (this.movementHistory.length < 10) return false
    
    // Calculate variance in position
    const xValues = this.movementHistory.map(m => m.x)
    const yValues = this.movementHistory.map(m => m.y)
    
    const xVariance = this.calculateVariance(xValues)
    const yVariance = this.calculateVariance(yValues)
    
    // Require minimal natural movement (very low threshold)
    // Real people naturally move slightly even when trying to stand still
    const hasMovement = (xVariance > 0.0001 || yVariance > 0.0001)
    
    return hasMovement
  }
  
  private calculateVariance(values: number[]): number {
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2))
    return squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length
  }
  
  hasSufficientMovement(): boolean {
    // Allow detection to work even without movement initially
    // This is a soft validation that becomes stricter over time
    return this.movementHistory.length < 20 || this.hasNaturalMovement
  }

  private calculateConfidence(detection: BodyPartDetection, landmarks: any[]): number {
    const visibleLandmarks = landmarks.filter(l => l && l.visibility > 0.5).length
    return visibleLandmarks / landmarks.length
  }

  async send(image: any): Promise<void> {
    if (this.pose) {
      console.log('[PoseDetector] Sending image to pose')
      await this.pose.send({ image })
    }
  }

  cleanup(): void {
    if (this.pose) {
      this.pose.close()
      this.pose = null
    }
    this.isInitialized = false
    this.movementHistory = []
    this.hasNaturalMovement = false
    
    // Reset body language tracking
    this.eyeContactTracking.cameraFacingTime = 0
    this.eyeContactTracking.totalFrames = 0
    this.eyeContactTracking.facingCamera = false
    this.eyeContactTracking.lookingAwayTime = 0
    this.eyeContactTracking.lookingDownTime = 0
    this.eyeContactTracking.lookingLeftTime = 0
    this.eyeContactTracking.lookingRightTime = 0
    
    this.handTracking.leftWristHistory = []
    this.handTracking.rightWristHistory = []
    this.handTracking.totalMovementDistance = 0
    this.handTracking.handsHiddenFrames = 0
    this.handTracking.handsVisibleFrames = 0
    this.handTracking.lastPositions = { left: null as { x: number; y: number } | null, right: null as { x: number; y: number } | null }
    this.handTracking.gestureCount = 0
    this.handTracking.gestureStartTime = null
    this.handTracking.totalGestureDuration = 0
    
    this.postureTracking.shoulderHistory = []
    this.postureTracking.headHistory = []
    this.postureTracking.hipHistory = []
    this.postureTracking.bodyCenterHistory = []
    this.postureTracking.lastPositions = {
      leftShoulder: null as { x: number; y: number } | null,
      rightShoulder: null as { x: number; y: number } | null,
      head: null as { x: number; y: number } | null,
      leftHip: null as { x: number; y: number } | null,
      rightHip: null as { x: number; y: number } | null
    }
    
    this.facialStabilityTracking.faceVisibleFrames = 0
    this.facialStabilityTracking.headMovementHistory = []
    this.facialStabilityTracking.headShakingDetected = false
    
    this.standingStabilityTracking.bodyMovementHistory = []
    this.standingStabilityTracking.pacingDetected = false
    
    this.confidenceHistory = []
    this.timeline = []
    this.lastTimelineUpdate = 0
  }
}

let poseDetectorInstance: PoseDetector | null = null

export function getPoseDetector(): PoseDetector {
  if (!poseDetectorInstance) {
    poseDetectorInstance = new PoseDetector()
  }
  return poseDetectorInstance
}

export function cleanupPoseDetector(): void {
  if (poseDetectorInstance) {
    poseDetectorInstance.cleanup()
    poseDetectorInstance = null
  }
}
