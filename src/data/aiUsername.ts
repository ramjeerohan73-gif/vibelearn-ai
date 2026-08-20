import type { AgeBracket, Persona } from '../types/onboarding'

const PREFIXES: Record<Persona, string[]> = {
  'cool-trendy': ['Neon', 'Vibe', 'Pulse', 'Echo', 'Flux'],
  'professional-academic': ['Scholar', 'Logic', 'Prime', 'Apex', 'Core'],
  motivator: ['Blaze', 'Spark', 'Rise', 'Boost', 'Peak'],
  'calm-friendly': ['Breeze', 'Glow', 'Haven', 'Mellow', 'Zen'],
  friendly: ['Buddy', 'Pal', 'Friend', 'Amigo', 'Chum'],
  strict: ['Commander', 'Director', 'Chief', 'Boss', 'Leader'],
  encouraging: ['Cheerleader', 'Supporter', 'Motivator', 'Inspiration', 'Booster'],
  professional: ['Expert', 'Specialist', 'Consultant', 'Advisor', 'Pro'],
}

const SUFFIXES: Record<AgeBracket, string[]> = {
  kids: ['Star', 'Joy', 'Bee', 'Pop'],
  teens: ['Nova', 'Wave', 'Edge', 'Flow'],
  'young-adults': ['Mind', 'Quest', 'Path', 'Code'],
  adults: ['Pro', 'Lead', 'Wise', 'Guide'],
  child: ['Star', 'Joy', 'Bee', 'Pop'],
  teen: ['Nova', 'Wave', 'Edge', 'Flow'],
  adult: ['Pro', 'Lead', 'Wise', 'Guide'],
  senior: ['Master', 'Sage', 'Elder', 'Guide', 'Wise'],
}

export const AGE_OPTIONS = [
  { value: 'kids' as const, label: 'Kids (1 to 10 years old) 🧒' },
  { value: 'teens' as const, label: 'Teens (11 to 20 years old) 🧑' },
  {
    value: 'young-adults' as const,
    label: 'Young Adults (21 to 29 years old) 🧑‍🎓',
  },
  { value: 'adults' as const, label: 'Adults (30+ years old) 🧑‍💼' },
]

export const PERSONA_OPTIONS = [
  { value: 'cool-trendy' as const, label: 'Cool & Trendy 😎' },
  {
    value: 'professional-academic' as const,
    label: 'Professional & Academic 📚',
  },
  { value: 'motivator' as const, label: 'Motivator & High-Energy 🔥' },
  { value: 'calm-friendly' as const, label: 'Calm & Friendly 🍃' },
]

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function generateAIUsername(
  ageBracket: AgeBracket,
  persona: Persona
): string {
  const prefix = pick(PREFIXES[persona])
  const suffix = pick(SUFFIXES[ageBracket])
  const num = Math.floor(Math.random() * 90) + 10
  return `${prefix}${suffix}_${num}`
}

export function getPersonaTagline(persona: Persona | null): string {
  switch (persona) {
    case 'cool-trendy':
      return 'Stay sharp, stay trendy — your growth journey starts now.'
    case 'professional-academic':
      return 'Focused learning with clarity and structure.'
    case 'motivator':
      return "Let's crush your goals — high energy, high results!"
    case 'calm-friendly':
      return 'Take it steady — we are here to support every step.'
    case 'friendly':
      return 'Learning is better together — let us be your study buddy.'
    case 'strict':
      return 'Discipline and focus — the path to excellence.'
    case 'encouraging':
      return 'You can do this — every step forward counts!'
    case 'professional':
      return 'Expert guidance for your learning journey.'
    default:
      return 'Welcome to your personalized VibeLearn experience.'
  }
}

export function getAgeLabel(age: AgeBracket | null): string {
  if (!age) return ''
  return AGE_OPTIONS.find((o) => o.value === age)?.label ?? ''
}

export function getPersonaLabel(persona: Persona | null): string {
  if (!persona) return ''
  return PERSONA_OPTIONS.find((o) => o.value === persona)?.label ?? ''
}
