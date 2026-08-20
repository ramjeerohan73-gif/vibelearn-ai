import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

const BAR_COUNT = 32

export function AudioWaveform() {
  const [levels, setLevels] = useState<number[]>(() =>
    Array.from({ length: BAR_COUNT }, () => 0.3)
  )

  useEffect(() => {
    const id = setInterval(() => {
      setLevels(
        Array.from({ length: BAR_COUNT }, () => 0.15 + Math.random() * 0.85)
      )
    }, 120)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="flex h-40 items-end justify-center gap-1 sm:gap-1.5">
      {levels.map((h, i) => (
        <motion.div
          key={i}
          className="w-2 rounded-full sm:w-2.5"
          style={{
            background: `linear-gradient(to top, #2563eb, #8b5cf6, #f472b6)`,
            boxShadow: '0 0 12px rgba(139, 92, 246, 0.5)',
          }}
          animate={{
            height: `${h * 100}%`,
            opacity: [0.7, 1, 0.7],
          }}
          transition={{
            duration: 0.15,
            ease: 'easeOut',
          }}
        />
      ))}
    </div>
  )
}
