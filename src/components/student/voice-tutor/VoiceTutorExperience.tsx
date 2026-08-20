import { useState } from 'react'
import { AvatarSelectionScreen } from './AvatarSelectionScreen'
import { GenderSelectionScreen, type AvatarGender } from './GenderSelectionScreen'
import { AIVoiceTutorInterface } from './AIVoiceTutorInterface'

interface VoiceTutorExperienceProps {
  studentId: string
  onEnd: () => void
}

export function VoiceTutorExperience({ onEnd }: VoiceTutorExperienceProps) {
  const [showAvatarSelection, setShowAvatarSelection] = useState(true)
  const [showGenderSelection, setShowGenderSelection] = useState(false)
  const [showVoiceInterface, setShowVoiceInterface] = useState(false)
  const [selectedGender, setSelectedGender] = useState<AvatarGender | null>(null)

  const handleSelectWithAvatar = () => {
    setShowAvatarSelection(false)
    setShowGenderSelection(true)
  }

  const handleSelectWithoutAvatar = () => {
    setShowAvatarSelection(false)
    setShowVoiceInterface(true)
  }

  const handleSelectGender = (gender: AvatarGender) => {
    setSelectedGender(gender)
    setShowGenderSelection(false)
    setShowVoiceInterface(true)
  }

  const handleCloseGenderSelection = () => {
    setShowGenderSelection(false)
    setShowAvatarSelection(true)
  }

  const handleCloseVoiceInterface = () => {
    setShowVoiceInterface(false)
    setShowAvatarSelection(true)
    onEnd()
  }

  return (
    <>
      <AvatarSelectionScreen
        isOpen={showAvatarSelection}
        onClose={onEnd}
        onSelectWithAvatar={handleSelectWithAvatar}
        onSelectWithoutAvatar={handleSelectWithoutAvatar}
      />

      <GenderSelectionScreen
        isOpen={showGenderSelection}
        onClose={handleCloseGenderSelection}
        onSelectGender={handleSelectGender}
      />

      <AIVoiceTutorInterface
        isOpen={showVoiceInterface}
        onClose={handleCloseVoiceInterface}
        avatarGender={selectedGender}
      />
    </>
  )
}
