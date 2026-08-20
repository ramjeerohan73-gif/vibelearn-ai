import type { RoleAccent, UserRole } from '../types/onboarding'

export interface RoleFeature {
  icon: string
  title: string
  subtitle: string
}

export interface RoleCardData {
  id: UserRole | 'confidence' | 'language'
  emoji: string
  title: string
  features: RoleFeature[]
  accent: RoleAccent
}

export const ROLE_CARDS: RoleCardData[] = [
  {
    id: 'student',
    emoji: '🧑‍🎓',
    title: 'As a Student',
    accent: 'blue',
    features: [
      {
        icon: '📅',
        title: 'Smart Micro-Study Planner',
        subtitle: 'Stress-free schedule',
      },
      {
        icon: '🛑',
        title: 'Anonymous "I\'m Stuck" Panic Button',
        subtitle: 'Instant help when overwhelmed',
      },
      {
        icon: '🎙️',
        title: 'Voice Note-Taking & AI Explainer',
        subtitle: 'Hands-free learning capture',
      },
      {
        icon: '🪙',
        title: 'Earn SchoolBucks (Virtual Rewards)',
        subtitle: 'Gamified progress rewards',
      },
    ],
  },
  {
    id: 'confidence',
    emoji: '🗣️',
    title: 'As a Confidence Builder',
    accent: 'coral',
    features: [
      {
        icon: '🎤',
        title: 'Virtual Presentation Room',
        subtitle: 'Stage Fright Killer',
      },
      {
        icon: '📊',
        title: 'Real-time Voice & Filler-word Analyzer',
        subtitle: 'Uhm/Like tracker',
      },
      {
        icon: '📈',
        title: 'Confidence Score Meter & Weekly Badges',
        subtitle: 'Track your speaking growth',
      },
      {
        icon: '🔊',
        title: '"Virtual Heckler" Crowd Noise Simulator',
        subtitle: 'Practice under pressure',
      },
    ],
  },
  {
    id: 'teacher',
    emoji: '👩‍🏫',
    title: 'As a Teacher / School',
    accent: 'purple',
    features: [
      {
        icon: '⚠️',
        title: 'Real-time Class Difficulty Alerts',
        subtitle: 'Spot struggling learners early',
      },
      {
        icon: '🤖',
        title: 'AI Feedback Translator',
        subtitle: 'For peaceful PTMs',
      },
      {
        icon: '🔮',
        title: 'AI Syllabus Predictive Analysis',
        subtitle: 'Board Guess Papers',
      },
      {
        icon: '🪙',
        title: 'Discipline Gamification Control Center',
        subtitle: 'Reward positive classroom behavior',
      },
    ],
  },
  {
    id: 'language',
    emoji: '🌍',
    title: 'As a Language Learner',
    accent: 'mint',
    features: [
      {
        icon: '💬',
        title: 'AI Interactive Voice Buddy',
        subtitle: 'No-judgment audio calls',
      },
      {
        icon: '🎯',
        title: 'Fluency Tracker & Pronunciation Corrector',
        subtitle: 'Sharpen every syllable',
      },
      {
        icon: '📚',
        title: 'Vocabulary Quests & Daily Streaks',
        subtitle: 'Build words that stick',
      },
      {
        icon: '🔄',
        title: '"Shadowing Tech" Native Accent Matcher',
        subtitle: 'Sound like a native speaker',
      },
    ],
  },
]

export const ROLE_LABELS: Record<string, string> = {
  student: 'Student',
  confidence: 'Confidence Builder',
  teacher: 'Teacher / School',
  language: 'Language Learner',
}

export function getRoleCard(role: UserRole | 'confidence' | 'language' | null) {
  return ROLE_CARDS.find((c) => c.id === role)
}
