import { useState, useEffect } from 'react'
import { FuturisticAICore } from '../components/student/voice-tutor/FuturisticAICore'
import { useAuth } from '../context/AuthContext'
import type { TutorMode } from '../services/settingsIntegrationService'

export default function VoiceConversationPage() {
  const { user } = useAuth()
  const [avatarGender, setAvatarGender] = useState<'male' | 'female'>('male')
  const language = 'en-US'
  const mode: TutorMode = 'teacher'

  useEffect(() => {
    console.log('VoiceConversationPage: Component mounted')
    const params = new URLSearchParams(window.location.search)
    const gender = params.get('gender') || 'male'
    setAvatarGender(gender as 'male' | 'female')
    console.log('VoiceConversationPage: Gender set to', gender)
  }, [])

  const handleBack = () => {
    window.history.pushState({}, '', '/')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  console.log('VoiceConversationPage: Rendering, user:', user?.uid)

  if (!user?.uid) {
    console.log('VoiceConversationPage: No user, returning null')
    return null
  }

  console.log('VoiceConversationPage: Rendering FuturisticAICore')
  return (
    <FuturisticAICore
      avatarGender={avatarGender}
      language={language}
      mode={mode}
      studentId={user.uid}
      onBack={handleBack}
    />
  )
}
