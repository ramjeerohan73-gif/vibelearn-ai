import { useEffect, useState } from 'react'

export function VibelearnLogo() {
  const [animationPhase, setAnimationPhase] = useState<'initial' | 'dot' | 'particles' | 'icon' | 'text' | 'complete'>('initial')

  useEffect(() => {
    // 0.0s: Initial state
    const timer1 = setTimeout(() => setAnimationPhase('dot'), 0)
    
    // 0.2s: Dot appears and pulses
    const timer2 = setTimeout(() => setAnimationPhase('particles'), 200)
    
    // 0.6s: Particles swirl into icon
    const timer3 = setTimeout(() => setAnimationPhase('icon'), 600)
    
    // 1.2s: Text fades in
    const timer4 = setTimeout(() => setAnimationPhase('text'), 1200)
    
    // 1.8s: Complete
    const timer5 = setTimeout(() => setAnimationPhase('complete'), 1800)

    return () => {
      clearTimeout(timer1)
      clearTimeout(timer2)
      clearTimeout(timer3)
      clearTimeout(timer4)
      clearTimeout(timer5)
    }
  }, [])

  // Particle positions for swirling animation
  const particlePositions = [
    { startX: 0, startY: 0, endX: -30, endY: 20, delay: 0 },
    { startX: 0, startY: 0, endX: -15, endY: 40, delay: 0.05 },
    { startX: 0, startY: 0, endX: 0, endY: 60, delay: 0.1 },
    { startX: 0, startY: 0, endX: 15, endY: 40, delay: 0.15 },
    { startX: 0, startY: 0, endX: 30, endY: 20, delay: 0.2 },
    { startX: 0, startY: 0, endX: -20, endY: 0, delay: 0.25 },
    { startX: 0, startY: 0, endX: 0, endY: 20, delay: 0.3 },
    { startX: 0, startY: 0, endX: 20, endY: 0, delay: 0.35 },
    { startX: 0, startY: 0, endX: -10, endY: -10, delay: 0.4 },
    { startX: 0, startY: 0, endX: 10, endY: -10, delay: 0.45 },
    { startX: 0, startY: 0, endX: -40, endY: 30, delay: 0.5 },
    { startX: 0, startY: 0, endX: 40, endY: 30, delay: 0.55 },
  ]

  return (
    <div className="vibelearn-logo-container" aria-label="vibelearn-ai animated logo">
      {/* Background */}
      <div className="logo-background" />
      
      {/* Pulsing dot */}
      <div className={`logo-dot ${animationPhase === 'dot' ? 'pulse' : ''} ${animationPhase !== 'initial' ? 'visible' : ''}`} />
      
      {/* Ripple effect */}
      <div className={`logo-ripple ${animationPhase === 'particles' ? 'active' : ''}`} />
      
      {/* Particles */}
      <div className="logo-particles">
        {particlePositions.map((pos, i) => (
          <div
            key={i}
            className={`particle ${animationPhase === 'icon' || animationPhase === 'text' || animationPhase === 'complete' ? 'assembled' : ''}`}
            style={{
              '--startX': `${pos.startX}px`,
              '--startY': `${pos.startY}px`,
              '--endX': `${pos.endX}px`,
              '--endY': `${pos.endY}px`,
              '--delay': `${pos.delay}s`,
            } as React.CSSProperties}
          />
        ))}
      </div>
      
      {/* Icon - V shape */}
      <div className={`logo-icon ${animationPhase === 'icon' || animationPhase === 'text' || animationPhase === 'complete' ? 'visible' : ''}`}>
        <svg viewBox="0 0 80 80" className="icon-svg">
          <defs>
            <linearGradient id="iconGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#15F5BA" />
              <stop offset="50%" stopColor="#836FFF" />
              <stop offset="100%" stopColor="#15F5BA" />
            </linearGradient>
            <filter id="iconGlow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* V shape */}
          <path
            d="M20 60 L40 20 L60 60"
            stroke="url(#iconGradient)"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#iconGlow)"
          />
          {/* Center dot */}
          <circle cx="40" cy="40" r="5" fill="#15F5BA" filter="url(#iconGlow)" />
        </svg>
      </div>
      
      {/* Text */}
      <div className={`logo-text ${animationPhase === 'text' || animationPhase === 'complete' ? 'visible' : ''}`}>
        vibelearn-ai
      </div>
      
      {/* Static fallback for reduced motion */}
      <noscript>
        <img src="/assets/vibelearn-logo.svg" alt="vibelearn-ai" className="static-fallback" />
      </noscript>
    </div>
  )
}
