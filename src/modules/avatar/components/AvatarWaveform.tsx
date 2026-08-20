interface AvatarWaveformProps {
  active: boolean
}

export function AvatarWaveform({ active }: AvatarWaveformProps) {
  return (
    <div className={`avatar-waveform${active ? ' is-active' : ''}`} aria-hidden="true">
      {Array.from({ length: 12 }, (_, index) => (
        <span key={index} style={{ animationDelay: `${index * 0.08}s` }} />
      ))}
    </div>
  )
}
