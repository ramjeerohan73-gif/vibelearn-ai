import { useState } from 'react'
import { AvatarVoiceInterface } from './AvatarVoiceInterface'
import type { TutorMode } from '../../../services/settingsIntegrationService'

interface FuturisticAICoreProps {
  avatarGender: 'male' | 'female'
  language: string
  mode: TutorMode
  studentId: string
  onBack: () => void
}

export function FuturisticAICore({
  avatarGender,
  language,
  mode,
  studentId,
  onBack,
}: FuturisticAICoreProps) {
  const [isOpen, setIsOpen] = useState(true)

  const handleClose = () => {
    setIsOpen(false)
    onBack()
  }

  return (
    <AvatarVoiceInterface
      isOpen={isOpen}
      onClose={handleClose}
      avatarGender={avatarGender}
      language={language}
      mode={mode}
      studentId={studentId}
      showAvatar={true}
    />
  )
}
