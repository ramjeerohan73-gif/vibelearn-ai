import { motion } from 'framer-motion'
import { Mic } from '../ui/icons'
import { DashboardShell } from './DashboardShell'

export function ConfidenceDashboard() {
  return (
    <DashboardShell commandCenterTitle="Confidence Builder Studio">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card flex items-center gap-4 p-6"
      >
        <Mic className="h-8 w-8 text-pink-500" />
        <p className="text-sm text-slate-600">
          Presentation room and filler-word analyzer modules connect here soon.
        </p>
      </motion.section>
    </DashboardShell>
  )
}
