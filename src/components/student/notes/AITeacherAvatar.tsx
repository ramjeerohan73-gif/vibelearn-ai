import { useState, useEffect } from 'react'

interface AITeacherAvatarProps {
  isSpeaking: boolean
  language: 'english' | 'urdu'
}

export function AITeacherAvatar({ isSpeaking, language }: AITeacherAvatarProps) {
  const [animationPhase, setAnimationPhase] = useState(0)
  const [breathingPhase, setBreathingPhase] = useState(0)
  const [speakingIntensity, setSpeakingIntensity] = useState(0)
  
  useEffect(() => {
    if (!isSpeaking) {
      setAnimationPhase(0)
      setBreathingPhase(0)
      setSpeakingIntensity(0)
      return
    }
    
    // Natural breathing animation cycle
    const breathingInterval = setInterval(() => {
      setBreathingPhase(prev => (prev + 1) % 2)
    }, 2000)
    
    // Expression changes for natural teaching feel
    const phaseInterval = setInterval(() => {
      setAnimationPhase(prev => (prev + 1) % 5)
    }, 1800)
    
    // Speaking intensity for emphasis
    const intensityInterval = setInterval(() => {
      setSpeakingIntensity(prev => (prev + 1) % 4)
    }, 600)
    
    return () => {
      clearInterval(breathingInterval)
      clearInterval(phaseInterval)
      clearInterval(intensityInterval)
    }
  }, [isSpeaking])

  const getAvatarStyle = () => {
    const baseStyle = {
      container: 'relative w-48 h-48 mx-auto mb-10',
      circle: 'absolute inset-0 rounded-full',
      face: 'absolute inset-8 rounded-full flex items-center justify-center',
      glow: isSpeaking ? 'animate-pulse' : ''
    }
    
    // Dynamic glow intensity based on speaking
    const glowIntensity = speakingIntensity === 0 ? 'blur-xl' : 
                        speakingIntensity === 1 ? 'blur-2xl' : 
                        speakingIntensity === 2 ? 'blur-3xl' : 'blur-4xl'
    
    return {
      ...baseStyle,
      glowIntensity
    }
  }

  const getExpression = () => {
    if (!isSpeaking) return '👩‍🏫'
    
    // More diverse expressions for natural teaching
    const expressions = ['🗣️', '📖', '🧠', '💡', '✨']
    return expressions[animationPhase]
  }

  const getGlowColor = () => {
    // Warmer, more educational color palette
    const colors = [
      'bg-purple-400/40',
      'bg-pink-400/40', 
      'bg-rose-400/40',
      'bg-orange-400/40',
      'bg-amber-400/40'
    ]
    return colors[animationPhase]
  }

  const getBreathingAnimation = () => {
    return breathingPhase === 0 ? 'scale-100' : 'scale-105'
  }

  const avatarStyle = getAvatarStyle()

  return (
    <div className={avatarStyle.container}>
      {/* Multi-layered premium glowing effect */}
      <div className={`${avatarStyle.circle} ${avatarStyle.glow} ${getGlowColor()} ${avatarStyle.glowIntensity}`} />
      <div className={`${avatarStyle.circle} ${avatarStyle.glow} ${getGlowColor()} blur-lg`} style={{ animationDelay: '0.2s' }} />
      <div className={`${avatarStyle.circle} ${avatarStyle.glow} ${getGlowColor()} blur-md`} style={{ animationDelay: '0.4s' }} />
      
      {/* Premium avatar face with warm gradient */}
      <div className={`${avatarStyle.face} bg-gradient-to-br from-purple-500 via-pink-500 to-rose-500 shadow-2xl transform transition-transform duration-1000 ${getBreathingAnimation()}`}>
        <div className="text-7xl transform transition-all duration-300">
          {getExpression()}
        </div>
      </div>
      
      {/* Elegant speech bubble with teacher status */}
      <div className={`absolute -bottom-24 left-1/2 -translate-x-1/2 bg-white px-8 py-4 rounded-2xl shadow-2xl transition-all duration-500 ${
        isSpeaking ? 'opacity-100 translate-y-0 scale-105' : 'opacity-0 translate-y-6 scale-95'
      }`}>
        <p className="text-base font-semibold text-gray-800 whitespace-nowrap">
          {isSpeaking ? (language === 'english' ? 'Teaching...' : 'درس دے رہی ہے...') : ''}
        </p>
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-5 h-5 bg-white rotate-45 shadow-md" />
      </div>
      
      {/* Enhanced particle effects for speaking */}
      {isSpeaking && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="absolute w-3 h-3 bg-purple-400 rounded-full animate-ping"
              style={{
                top: `${15 + i * 20}%`,
                left: `${15 + i * 20}%`,
                animationDelay: `${i * 0.15}s`
              }}
            />
          ))}
        </div>
      )}
      
      {/* Subtle heart particles for caring teacher feel */}
      {isSpeaking && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(2)].map((_, i) => (
            <div
              key={i}
              className="absolute text-2xl animate-bounce"
              style={{
                top: `${70 + i * 15}%`,
                right: `${10 + i * 15}%`,
                animationDelay: `${i * 0.3}s`
              }}
            >
                💕
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
