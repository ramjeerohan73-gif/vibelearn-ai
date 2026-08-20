import { motion } from 'framer-motion'
import { ArrowLeft, Check, XCircle } from '../../ui/icons'
import { returnToHomepage } from './homepageTheme'

export function StudentProfileView() {
  const activityLog: any[] = []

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
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="mt-1 text-slate-600">Activity calendar & session history</p>
      </header>

      <section className="glass p-6 rounded-2xl">
        <h2 className="mb-4 text-lg font-bold text-purple-600">Activity Calendar</h2>
        <div className="space-y-3">
          {activityLog.map((entry, i) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              className="flex items-center gap-4 rounded-xl border border-white/80 bg-white/70 px-4 py-3"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                  entry.status === 'completed'
                    ? 'bg-emerald-100 text-emerald-600'
                    : 'bg-red-100 text-red-500'
                }`}
              >
                {entry.status === 'completed' ? (
                  <Check className="h-5 w-5" />
                ) : (
                  <XCircle className="h-5 w-5" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-800">{entry.date}</span>
                  <span className="text-xs text-slate-400">·</span>
                  <span className="text-sm text-slate-500">{entry.time}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                      entry.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-red-100 text-red-600'
                    }`}
                  >
                    {entry.status === 'completed' ? 'Completed ✅' : 'Missed ❌'}
                  </span>
                </div>
                <p className="mt-0.5 text-sm text-slate-600">{entry.label}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  )
}
