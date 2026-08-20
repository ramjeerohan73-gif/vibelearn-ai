import { motion } from 'framer-motion'
import { ArrowLeft } from '../../ui/icons'
import { DocumentUploader } from '../study-plan/DocumentUploader'
import { StudyTimelineTable } from '../study-plan/StudyTimelineTable'
import { returnToHomepage } from './homepageTheme'
import { useStudentDashboard } from '../../../hooks/useStudentDashboard'

export function StudentStudyPlanView() {
  const { studyRows, isLoading } = useStudentDashboard()
  const hasStudyPlanUpload = studyRows.length > 0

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
        <h1 className="text-2xl font-bold text-slate-900">My Study Plan</h1>
        <p className="mt-1 text-slate-600">
          {hasStudyPlanUpload 
            ? 'Your AI-generated study timeline is below'
            : 'Upload your syllabus or enter topics — your AI timeline appears after upload'
          }
        </p>
      </header>
      <DocumentUploader />
      {hasStudyPlanUpload && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <StudyTimelineTable />
        </motion.div>
      )}
      {isLoading && studyRows.length === 0 && (
        <div className="text-center text-sm text-slate-500">
          Loading your study plans...
        </div>
      )}
    </div>
  )
}
