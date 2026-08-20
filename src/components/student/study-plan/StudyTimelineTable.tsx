import { motion } from 'framer-motion'
import { Bell, Check, Mic2, Play, XCircle, BookOpen, Calendar } from '../../ui/icons'
import { ACTION_BUTTON_GRADIENT } from '../../../data/student/themeAccents'
import { ThemeGlass } from '../ui/ThemeGlass'
import { useStudentDashboard } from '../../../hooks/useStudentDashboard'
import type { StudyPlanRow, TaskStatus } from '../../../types/student'

const statusStyles: Record<TaskStatus, string> = {
  completed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  pending: 'border-amber-200 bg-amber-50 text-amber-700',
  missed: 'border-rose-200 bg-rose-50 text-rose-700',
}

function getStatusLabel(row: StudyPlanRow) {
  if (row.status === 'completed') return 'Completed'
  if (row.status === 'missed') return 'Pending (missed day)'
  return row.lastSessionId ? 'Pending verification' : 'Pending'
}

function StatusIcon({ status }: { status: TaskStatus }) {
  if (status === 'completed') return <Check className="h-4 w-4" />
  if (status === 'missed') return <XCircle className="h-4 w-4" />
  return <Bell className="h-4 w-4" />
}

export function StudyTimelineTable() {
  const {
    studyRows,
    startLearningSession,
    makeupNotice,
    progressReport,
    activeSessionRowId,
  } = useStudentDashboard()

  return (
    <ThemeGlass className="overflow-hidden p-0">
      <div className="border-b border-slate-200/80 px-6 py-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-wide text-blue-500">
              AI verified daily plan
            </p>
            <h3 className="text-xl font-black text-slate-900">Learning Tasks</h3>
            <p className="mt-1 text-sm text-slate-500">
              Completion is unlocked only after real AI Voice Tutor interaction.
            </p>
          </div>
          <div className="min-w-[260px] rounded-2xl border border-slate-200 bg-white/75 p-4">
            <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-500">
              <span>Progress</span>
              <span>{progressReport.completionRate}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <motion.div
                layout
                className="h-full rounded-full bg-emerald-500"
                animate={{ width: `${progressReport.completionRate}%` }}
                transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs font-bold">
              <span className="rounded-lg bg-emerald-50 px-2 py-1 text-emerald-700">
                {progressReport.completedTasks} done
              </span>
              <span className="rounded-lg bg-amber-50 px-2 py-1 text-amber-700">
                {progressReport.pendingTasks} pending
              </span>
              <span className="rounded-lg bg-blue-50 px-2 py-1 text-blue-700">
                {progressReport.streakDays} streak
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        {studyRows.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="mb-4 rounded-full bg-blue-50 p-6"
            >
              <BookOpen className="h-12 w-12 text-blue-400" />
            </motion.div>
            <motion.h3
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-lg font-bold text-slate-800"
            >
              No study plan yet
            </motion.h3>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-2 text-sm text-slate-600"
            >
              Upload your syllabus or enter topics to generate your personalized AI study timeline
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-6 flex items-center gap-2 text-sm text-slate-500"
            >
              <Calendar className="h-4 w-4" />
              <span>Your plan will appear here after creation</span>
            </motion.div>
          </div>
        ) : (
          <table className="w-full min-w-[840px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3">Task Name</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status Badge</th>
                <th className="px-4 py-3">Pending History</th>
                <th className="px-4 py-3">Target</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {studyRows.map((row, i) => {
                const isActive = activeSessionRowId === row.id
                return (
                  <motion.tr
                    key={row.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      backgroundColor:
                        row.status === 'completed'
                          ? 'rgba(236, 253, 245, 0.85)'
                          : row.mergedWithToday
                            ? 'rgba(255, 251, 235, 0.65)'
                            : 'rgba(255, 255, 255, 0)',
                    }}
                    transition={{ delay: i * 0.04 }}
                    className="border-b border-slate-100/80"
                  >
                    <td className="px-4 py-4">
                      <div className="font-black text-slate-900">{row.title}</div>
                      <div className="mt-1 text-xs text-slate-500">{row.slos}</div>
                    </td>
                    <td className="px-4 py-4 font-semibold text-slate-700">{row.date}</td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-black ${statusStyles[row.status]}`}
                      >
                        <StatusIcon status={row.status} />
                        {getStatusLabel(row)}
                      </span>
                      {row.interactionScore !== undefined && (
                        <p className="mt-1 text-xs font-semibold text-slate-500">
                          interaction score {row.interactionScore}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-600">
                      {row.pendingHistory.length > 0 ? (
                        <div className="space-y-1">
                          {row.pendingHistory.slice(-2).map((item) => (
                            <p key={item} className="rounded-lg bg-slate-100 px-2 py-1">
                              {item}
                            </p>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-400">No missed days</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className="flex items-center gap-1.5 font-semibold text-slate-700"
                        title="AI reminder scheduled"
                      >
                        {row.targetTime}
                        <Bell className="h-3.5 w-3.5 text-blue-400" />
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => startLearningSession(row.id)}
                        disabled={isActive}
                        className={`inline-flex items-center gap-2 rounded-xl bg-gradient-to-r ${ACTION_BUTTON_GRADIENT} px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-violet-500/25 disabled:cursor-wait disabled:opacity-70 sm:text-sm`}
                      >
                        {isActive ? <Mic2 className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                        {isActive ? 'Session active' : 'Start the Class'}
                      </motion.button>
                    </td>
                  </motion.tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {makeupNotice && (
        <p className="border-t border-amber-200/60 bg-amber-50/50 px-6 py-3 text-xs font-medium text-amber-800">
          {makeupNotice}
        </p>
      )}
    </ThemeGlass>
  )
}
