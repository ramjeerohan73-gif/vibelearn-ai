import { motion } from 'framer-motion'
import { Coins, Gift, TrendingUp } from '../ui/icons'

interface SchoolBucksWalletProps {
  balance?: number
  weeklyEarned?: number
}

export function SchoolBucksWallet({
  balance = 1240,
  weeklyEarned = 180,
}: SchoolBucksWalletProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.15 }}
      className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/90 via-white/80 to-orange-50/70 p-6 shadow-glow-amber backdrop-blur-md"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-400 text-white shadow-lg shadow-amber-400/40">
            <Coins className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-700/80">
              SchoolBucks Wallet
            </p>
            <p className="text-3xl font-extrabold text-amber-900">
              {balance.toLocaleString()}
              <span className="ml-1 text-lg font-bold text-amber-600">SB</span>
            </p>
          </div>
        </div>
        <Gift className="h-8 w-8 text-amber-400/60" />
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-100/80 bg-white/60 px-3 py-2">
        <TrendingUp className="h-4 w-4 text-emerald-500" />
        <p className="text-sm text-slate-700">
          <span className="font-bold text-emerald-600">+{weeklyEarned}</span> earned this week
        </p>
      </div>

      <p className="mt-3 text-xs text-amber-800/70">
        Redeem rewards, streak boosts, and classroom perks with your balance.
      </p>
    </motion.div>
  )
}
