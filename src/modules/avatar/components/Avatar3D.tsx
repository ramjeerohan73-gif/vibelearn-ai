import { useEffect, useRef } from 'react'
import type { AvatarAnimState, AvatarGender } from '../types/avatarTypes'

interface Avatar3DProps {
  gender: AvatarGender
  animState: AvatarAnimState
  speaking: boolean
  lipIntensity?: number
}

export function Avatar3D({ gender, animState, speaking, lipIntensity = 0 }: Avatar3DProps) {
  const figureRef = useRef<HTMLDivElement>(null)
  const mouthRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const figure = figureRef.current
    if (!figure) return undefined

    const onMove = (event: MouseEvent) => {
      const rect = figure.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      const rotateY = ((event.clientX - centerX) / rect.width) * 16
      const rotateX = ((event.clientY - centerY) / rect.height) * -12
      figure.style.transform = `rotateY(${rotateY}deg) rotateX(${rotateX}deg)`
    }

    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  useEffect(() => {
    const mouth = mouthRef.current
    if (!mouth) return
    const height = speaking ? 4 + lipIntensity * 16 : 4
    mouth.style.height = `${height}%`
  }, [lipIntensity, speaking])

  return (
    <div
      className={`avatar-3d ${gender} ${speaking ? 'speaking' : ''} state-${animState}`}
      data-state={animState}
      aria-label={`${gender} AI avatar`}
    >
      <div className="avatar-3d-glow" aria-hidden="true" />
      <div className="avatar-3d-figure" ref={figureRef}>
        <div className="avatar-3d-head">
          <div className="avatar-3d-hair" />
          <span className="avatar-3d-eye left" />
          <span className="avatar-3d-eye right" />
          <span className="avatar-3d-mouth" ref={mouthRef} />
        </div>
        <div className="avatar-3d-body">
          <span className="avatar-3d-chest-light" />
        </div>
        <span className="avatar-3d-arm left" />
        <span className="avatar-3d-arm right" />
      </div>
      <div className="avatar-3d-floor" aria-hidden="true" />
    </div>
  )
}
