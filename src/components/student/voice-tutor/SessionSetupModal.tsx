import { AnimatePresence, motion } from 'framer-motion'
import { Mic2, Play, X } from '../../ui/icons'
import { VOICE_LANGUAGES } from '../../../data/student/languages'
import type { VoiceGender } from '../../../types/student'
import { GlassButton } from '../../ui/GlassButton'
import { GlassSelect } from '../../ui/GlassSelect'

const GENDERS: { value: VoiceGender; label: string }[] = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'friendly', label: 'Friendly' },
]

export function SessionSetupModal() {
  const voiceConfig = { gender: 'male' as VoiceGender, language: 'en-US' }
  const setVoiceConfig = (config: Partial<typeof voiceConfig>) => {}
  const startVoiceCall = () => {}
  const returnHome = () => {}

  return null
}
