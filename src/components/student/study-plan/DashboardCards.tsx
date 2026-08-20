import { motion } from 'framer-motion'
import { TrendingUp, Target, Flame, Brain, BookOpen, Clock, Award, Zap } from '../../ui/icons'
import { ThemeGlass } from '../ui/ThemeGlass'
import { useStudentDashboard } from '../../../hooks/useStudentDashboard'

interface StatCardProps {
  icon: React.ReactNode
  label: string
  value: string | number
  trend?: string
  color: 'blue' | 'emerald' | 'amber' | 'violet' | 'rose'
}

const colorClasses = {
  blue: 'from-blue-500 to-blue-600 shadow-blue-500/25',
  emerald: 'from-emerald-500 to-emerald-600 shadow-emerald-500/25',
  amber: 'from-amber-500 to-amber-600 shadow-amber-500/25',
  violet: 'from-violet-500 to-violet-600 shadow-violet-500/25',
  rose: 'from-rose-500 to-rose-600 shadow-rose-500/25',
}

function StatCard({ icon, label, value, trend, color }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white to-slate-50 p-5 shadow-lg shadow-slate-200/50 dark:from-slate-800 dark:to-slate-900 dark:shadow-slate-900/50"
    >
      <div className={`absolute -right-4 -top-4 h-24 w-24 rounded-full bg-gradient-to-br ${colorClasses[color]} opacity-10 blur-2xl`} />
      <div className="relative">
        <div className={`inline-flex rounded-xl bg-gradient-to-br ${colorClasses[color]} p-2.5 text-white shadow-lg`}>
          {icon}
        </div>
        <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {label}
        </p>
        <p className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{value}</p>
        {trend && (
          <p className="mt-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">{trend}</p>
        )}
      </div>
    </motion.div>
  )
}

export function DashboardCards() {
  const {
    progressReport,
    dailyMotivation,
    studyTip,
    userProgress,
    weakSubjects,
    strongSubjects,
  } = useStudentDashboard()

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        icon={<Target className="h-5 w-5" />}
        label="Completion Rate"
        value={`${progressReport.completionRate}%`}
        trend="+2.5% this week"
        color="emerald"
      />
      <StatCard
        icon={<Flame className="h-5 w-5" />}
        label="Current Streak"
        value={`${progressReport.streakDays} days`}
        trend="Personal best!"
        color="amber"
      />
      <StatCard
        icon={<BookOpen className="h-5 w-5" />}
        label="Tasks Completed"
        value={progressReport.completedTasks}
        trend={`${progressReport.pendingTasks} remaining`}
        color="blue"
      />
      <StatCard
        icon={<Award className="h-5 w-5" />}
        label="Study Hours"
        value={userProgress?.totalStudyTime ? `${Math.round(userProgress.totalStudyTime / 60)}h` : '0h'}
        trend="On track"
        color="violet"
      />
    </div>
  )
}

export function MotivationCard() {
  const { dailyMotivation, studyTip } = useStudentDashboard()

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="space-y-4"
    >
      {dailyMotivation && (
        <ThemeGlass className="relative overflow-hidden rounded-2xl p-6">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 opacity-10 blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-2 mb-3">
              <Brain className="h-5 w-5 text-violet-500" />
              <p className="text-xs font-black uppercase tracking-wide text-violet-500">
                Daily Motivation
              </p>
            </div>
            <p className="text-lg font-semibold text-slate-900 dark:text-white">
              {dailyMotivation.message}
            </p>
            {dailyMotivation.quote && (
              <p className="mt-2 text-sm italic text-slate-600 dark:text-slate-400">
                "{dailyMotivation.quote}"
              </p>
            )}
          </div>
        </ThemeGlass>
      )}

      {studyTip && (
        <ThemeGlass className="relative overflow-hidden rounded-2xl p-6">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br from-blue-500 to-cyan-600 opacity-10 blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="h-5 w-5 text-blue-500" />
              <p className="text-xs font-black uppercase tracking-wide text-blue-500">
                AI Study Tip
              </p>
            </div>
            <p className="text-base font-medium text-slate-900 dark:text-white">
              {studyTip.tip}
            </p>
            {studyTip.category && (
              <span className="mt-3 inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                {studyTip.category}
              </span>
            )}
          </div>
        </ThemeGlass>
      )}
    </motion.div>
  )
}

export function SubjectAnalysisCard() {
  const { weakSubjects, strongSubjects } = useStudentDashboard()

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <ThemeGlass className="rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-5 w-5 text-emerald-500" />
          <p className="text-xs font-black uppercase tracking-wide text-emerald-500">
            Subject Analysis
          </p>
        </div>
        
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
              Strong Areas
            </p>
            <div className="flex flex-wrap gap-2">
              {strongSubjects.length > 0 ? (
                strongSubjects.map((subject, i) => (
                  <span
                    key={i}
                    className="rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                  >
                    {subject}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Complete more tasks to see your strengths
                </span>
              )}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
              Areas to Improve
            </p>
            <div className="flex flex-wrap gap-2">
              {weakSubjects.length > 0 ? (
                weakSubjects.map((subject, i) => (
                  <span
                    key={i}
                    className="rounded-full bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:bg-rose-900/30 dark:text-rose-300"
                  >
                    {subject}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Complete more tasks to see improvement areas
                </span>
              )}
            </div>
          </div>
        </div>
      </ThemeGlass>
    </motion.div>
  )
}
