import { motion } from 'framer-motion'
import { Languages } from '../ui/icons'
import { DashboardShell } from './DashboardShell'

export function LanguageDashboard() {
  return (
    <DashboardShell commandCenterTitle="Language Learner Lounge">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card flex items-center gap-4 p-6"
      >
        <Languages className="h-8 w-8 text-emerald-500" />
        <p className="text-sm text-slate-600">
          Voice buddy calls, fluency tracking, and vocab quests will appear here next.
        </p>
      </motion.section>
    </DashboardShell>
  )
}
