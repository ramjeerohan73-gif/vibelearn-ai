import { motion } from 'framer-motion'
import { ArrowLeft, Check } from '../../ui/icons'
import { SUBSCRIPTION_TIERS } from '../../../data/student/subscriptionTiers'
import { returnToHomepage } from './homepageTheme'

export function StudentSubscriptionsView() {
  return (
    <div className="space-y-6 p-4 sm:p-6">
      <button
        type="button"
        onClick={returnToHomepage}
        className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </button>
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Subscription Plans</h1>
        <p className="mt-1 text-slate-600">
          Aligned with Google Gemini API capacities
        </p>
      </header>
      <div className="grid gap-6 md:grid-cols-3">
        {SUBSCRIPTION_TIERS.map((tier, i) => (
          <motion.article
            key={tier.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className={`glass flex flex-col p-6 ${
              tier.highlight ? 'ring-2 ring-purple-500 shadow-glow-blue' : ''
            }`}
          >
            {tier.highlight && (
              <span className="mb-2 w-fit rounded-full bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-700">
                Most Popular
              </span>
            )}
            <span className="text-2xl">{tier.emoji}</span>
            <h2 className="mt-2 text-xl font-bold text-slate-900">{tier.name}</h2>
            <p className="mt-1">
              <span className="text-3xl font-extrabold">{tier.price}</span>
              <span className="text-slate-500">{tier.period}</span>
            </p>
            <ul className="mt-6 flex-1 space-y-3">
              {tier.features.map((f) => (
                <li key={f} className="flex gap-2 text-sm text-slate-700">
                  <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                  {f}
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="mt-6 rounded-xl py-3 text-sm font-bold text-white bg-gradient-to-r from-purple-500 to-pink-500"
            >
              Choose Plan
            </button>
          </motion.article>
        ))}
      </div>
    </div>
  )
}
