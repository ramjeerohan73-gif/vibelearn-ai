import { motion } from 'framer-motion'
import { ArrowRight } from '../ui/icons'
import type { RoleCardData } from '../../data/roleCards'
import { ACCENT_STYLES } from '../../theme/accentStyles'

interface RoleCardProps {
  card: RoleCardData
  index: number
  onSelect: () => void
}

const featureContainer = {
  hidden: {},
  show: (i: number) => ({
    transition: { staggerChildren: 0.1, delayChildren: 0.15 + i * 0.12 },
  }),
}

const featureItem = {
  hidden: { opacity: 0, x: -12 },
  show: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  },
}

export function RoleCard({ card, index, onSelect }: RoleCardProps) {
  const accent = ACCENT_STYLES[card.accent]

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      whileHover={{ scale: 1.03, y: -8 }}
      whileTap={{ scale: 0.98 }}
      onClick={onSelect}
      className={`group flex min-h-[320px] flex-col rounded-2xl border bg-white/70 p-6 text-left shadow-glass backdrop-blur-md transition-shadow duration-300 sm:min-h-[380px] sm:p-7 ${accent.border} ${accent.hover}`}
    >
      <span className="text-4xl sm:text-5xl">{card.emoji}</span>
      <h2 className={`mt-4 text-lg font-bold leading-tight sm:text-xl ${accent.text}`}>
        {card.title}
      </h2>

      <motion.ul
        className="mt-5 flex flex-1 flex-col gap-3"
        variants={featureContainer}
        initial="hidden"
        animate="show"
        custom={index}
      >
        {card.features.map((feature) => (
          <motion.li
            key={feature.title}
            variants={featureItem}
            className="flex gap-3 rounded-xl border border-white/60 bg-white/50 px-3 py-2.5 shadow-inner shadow-white/80"
          >
            <span className="text-lg leading-none" aria-hidden>
              {feature.icon}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-snug text-slate-800">
                {feature.title}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">{feature.subtitle}</p>
            </div>
          </motion.li>
        ))}
      </motion.ul>

      <span
        className={`mt-5 flex items-center gap-1 text-sm font-semibold opacity-70 transition-opacity group-hover:opacity-100 ${accent.text}`}
      >
        Continue
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </span>
    </motion.button>
  )
}
