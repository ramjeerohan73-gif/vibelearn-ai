export type StudentView =
  | 'home'
  | 'profile'
  | 'past-paper'
  | 'study-plan'
  | 'subscriptions'
  | 'settings'
  | 'terms'

export type VoicePhase = 'idle' | 'setup' | 'call' | 'analytics'

export type ThemeAccentId =
  | 'emerald'
  | 'electric-blue'
  | 'amber'
  | 'rose'
  | 'violet'
  | 'indigo'
  | 'orange'
  | 'mint'

export type DisplayMode = 'bright' | 'dark' | 'simple-white'

export type VoiceGender = 'male' | 'female' | 'friendly'

export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'missed'

export interface StudyPlanRow {
  id: string
  studentId: string
  date: string
  title: string
  slos: string
  targetTime: string
  status: TaskStatus
  createdAt: string
  updatedAt: string
  pendingDays: number
  pendingHistory: string[]
  lastSessionId?: string
  interactionScore?: number
  attended?: boolean | null
  mergedWithToday?: boolean
  dayNumber?: number
  questions?: any[]
  totalQuestions?: number
  completedQuestions?: number
  locked?: boolean
}

export interface VoiceTutorSession {
  id: string
  studentId: string
  taskId: string
  startTime: string
  endTime?: string
  interactionScore: number
  micActiveMs: number
  active: boolean
}

export interface ProgressReport {
  totalTasks: number
  completedTasks: number
  pendingTasks: number
  missedTasks: number
  completionRate: number
  streakDays: number
  totalQuestions?: number
  completedQuestions?: number
  accuracyRate?: number
  averageTimePerQuestion?: number
}

export interface ActivityLogEntry {
  id: string
  date: string
  time: string
  status: 'completed' | 'missed'
  quality?: 'excellent' | 'good' | 'poor'
  label: string
}

export interface VoiceSessionConfig {
  gender: VoiceGender
  language: string
}

export interface PostClassState {
  rating: number
  showNotes: boolean
  showMcqs: boolean
}

export interface DailyMotivation {
  message: string
  type: string
  emoji: string
  timestamp: string
}

export interface StudyTip {
  message: string
  category: string
  timestamp: string
}

export interface AISuggestion {
  type: string
  message: string
  priority: 'high' | 'medium' | 'low'
}

export interface UserProgress {
  totalStudyTimeSeconds: number
  completedTasks: number
  voiceScores: {
    knowledge: number
    speaking: number
    accuracy: number
    confidence: number
    final: number
  }
  currentStreakDays: number
  longestStreakDays: number
  totalPlansCompleted: number
  totalTasksCompleted: number
  strongSubjects: string[]
  weakSubjects: string[]
}
