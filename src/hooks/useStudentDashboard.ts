import { useState, useEffect, useCallback } from 'react'
import type { StudyPlanRow, ProgressReport, DailyMotivation, StudyTip, AISuggestion, UserProgress } from '../types/student'

const API_BASE = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3001/api'

export function useStudentDashboard() {
  const [studyRows, setStudyRows] = useState<StudyPlanRow[]>([])
  const [uploadedDocs, setUploadedDocs] = useState<string[]>([])
  const [activeSessionRowId, setActiveSessionRowId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Enhanced dashboard features
  const [dailyMotivation, setDailyMotivation] = useState<DailyMotivation | null>(null)
  const [studyTip, setStudyTip] = useState<StudyTip | null>(null)
  const [aiSuggestions, setAiSuggestions] = useState<AISuggestion[]>([])
  const [userProgress, setUserProgress] = useState<UserProgress | null>(null)
  const [weakSubjects, setWeakSubjects] = useState<string[]>([])
  const [strongSubjects, setStrongSubjects] = useState<string[]>([])

  // Get student ID (in production, this would come from auth)
  const studentId = 'student-demo-1'

  // Fetch study plans from backend
  const fetchStudyPlans = useCallback(async () => {
    console.log('[STUDY PLAN DEBUG] fetchStudyPlans called')
    console.log('[STUDY PLAN DEBUG] API_BASE:', API_BASE)
    console.log('[STUDY PLAN DEBUG] studentId:', studentId)
    
    try {
      setIsLoading(true)
      setError(null)
      
      const url = `${API_BASE}/study-plans`
      const headers = {
        'Content-Type': 'application/json',
        'X-Student-Id': studentId
      }
      
      console.log('[STUDY PLAN DEBUG] Fetching study plans from:', url)
      console.log('[STUDY PLAN DEBUG] Request headers:', headers)
      
      const response = await fetch(url, { headers })
      
      console.log('[STUDY PLAN DEBUG] Response status:', response.status)
      console.log('[STUDY PLAN DEBUG] Response ok:', response.ok)
      
      if (!response.ok) {
        const errorText = await response.text()
        console.error('[STUDY PLAN DEBUG] Response not ok. Status:', response.status)
        console.error('[STUDY PLAN DEBUG] Response text:', errorText)
        throw new Error('Failed to fetch study plans')
      }
      
      const data = await response.json()
      console.log('[STUDY PLAN DEBUG] Response data:', data)
      
      if (data.success && data.data && data.data.length > 0) {
        console.log('[STUDY PLAN DEBUG] Found', data.data.length, 'study plans')
        // Get the most recent active plan
        const activePlan = data.data.find((plan: any) => plan.status === 'active') || data.data[0]
        console.log('[STUDY PLAN DEBUG] Active plan ID:', activePlan.id)
        
        // Fetch plan details with tasks
        const planUrl = `${API_BASE}/study-plans/${activePlan.id}`
        console.log('[STUDY PLAN DEBUG] Fetching plan details from:', planUrl)
        
        const planResponse = await fetch(planUrl, {
          headers: {
            'Content-Type': 'application/json',
            'X-Student-Id': studentId
          }
        })
        
        console.log('[STUDY PLAN DEBUG] Plan details response status:', planResponse.status)
        console.log('[STUDY PLAN DEBUG] Plan details response ok:', planResponse.ok)
        
        if (planResponse.ok) {
          const planData = await planResponse.json()
          console.log('[STUDY PLAN DEBUG] Plan details data:', planData)
          if (planData.success && planData.data) {
            const planType = planData.data.type || planData.data.plan_type || 'topic'
            console.log('[STUDY PLAN DEBUG] Plan type:', planType)
            
            let rows
            if (planType === 'question' && planData.data.days) {
              rows = transformDaysToRows(planData.data.days, studentId)
            } else if (planData.data.tasks) {
              rows = transformTasksToRows(planData.data.tasks, studentId)
            } else {
              rows = []
            }
            
            console.log('[STUDY PLAN DEBUG] Transformed rows:', rows)
            setStudyRows(rows)
          }
        } else {
          const errorText = await planResponse.text()
          console.error('[STUDY PLAN DEBUG] Plan details fetch failed. Status:', planResponse.status)
          console.error('[STUDY PLAN DEBUG] Plan details error text:', errorText)
        }
      } else {
        console.log('[STUDY PLAN DEBUG] No study plans found or data structure invalid')
        setStudyRows([])
      }
    } catch (err) {
      console.error('[STUDY PLAN DEBUG] Error fetching study plans:', err)
      console.error('[STUDY PLAN DEBUG] Error message:', err instanceof Error ? err.message : String(err))
      console.error('[STUDY PLAN DEBUG] Error stack:', err instanceof Error ? err.stack : 'No stack trace')
      console.error('[STUDY PLAN DEBUG] Full error object:', JSON.stringify(err, Object.getOwnPropertyNames(err), 2))
      setError(err instanceof Error ? err.message : 'Failed to load study plans')
      setStudyRows([])
    } finally {
      setIsLoading(false)
    }
  }, [studentId])

  // Transform backend tasks to frontend StudyPlanRow format (V2 - 3 topics per day)
  const transformTasksToRows = useCallback((tasks: any[], studentId: string): StudyPlanRow[] => {
    // Sort tasks by day number
    const sortedTasks = [...tasks].sort((a, b) => a.dayNumber - b.dayNumber)
    
    // Determine which days are locked based on strict sequential progression
    // A day is locked if the previous day is not completed/verified
    return sortedTasks.map((task, index) => {
      // Day 1 is always unlocked
      if (task.dayNumber === 1) {
        return {
          id: task.id,
          studentId,
          dayNumber: task.dayNumber,
          date: formatDate(task.scheduledDate),
          title: `Day ${task.dayNumber}`,
          slos: task.topics?.join(', ') || '',
          targetTime: '135 Mins', // 3 topics x 45 mins
          status: task.status === 'verified' ? 'completed' :
                  task.status === 'completed' ? 'completed' :
                  task.status === 'in_progress' ? 'in_progress' :
                  task.status === 'missed' ? 'missed' : 'pending',
          createdAt: task.created_at,
          updatedAt: task.updated_at,
          pendingDays: 0,
          pendingHistory: [],
          lastSessionId: task.lastSessionId,
          interactionScore: task.voiceScores?.final || null,
          attended: task.status === 'completed',
          mergedWithToday: false,
          locked: false
        }
      }
      
      // Find the previous day's status
      const previousDay = sortedTasks.find(t => t.dayNumber === task.dayNumber - 1)
      const previousDayCompleted = previousDay && 
        (previousDay.status === 'completed' || previousDay.status === 'verified')
      
      // Day is locked if previous day is not completed and current day is pending
      const isLocked = !previousDayCompleted && task.status === 'pending'
      
      return {
        id: task.id,
        studentId,
        dayNumber: task.dayNumber,
        date: formatDate(task.scheduledDate),
        title: `Day ${task.dayNumber}`,
        slos: task.topics?.join(', ') || '',
        targetTime: '135 Mins', // 3 topics x 45 mins
        status: task.status === 'verified' ? 'completed' :
                task.status === 'completed' ? 'completed' :
                task.status === 'in_progress' ? 'in_progress' :
                task.status === 'missed' ? 'missed' : 'pending',
        createdAt: task.created_at,
        updatedAt: task.updated_at,
        pendingDays: 0,
        pendingHistory: [],
        lastSessionId: task.lastSessionId,
        interactionScore: task.voiceScores?.final || null,
        attended: task.status === 'completed',
        mergedWithToday: false,
        locked: isLocked
      }
    })
  }, [])

  // Transform question-based days to frontend StudyPlanRow format (V3)
  const transformDaysToRows = useCallback((days: any[], studentId: string): StudyPlanRow[] => {
    // Sort days by day number
    const sortedDays = [...days].sort((a, b) => a.dayNumber - b.dayNumber)
    
    // Determine which days are locked based on strict sequential progression
    // A day is locked if the previous day is not completed/verified
    return sortedDays.map((day) => {
      // Day 1 is always unlocked
      if (day.dayNumber === 1) {
        return {
          id: day.id,
          studentId,
          dayNumber: day.dayNumber,
          date: formatDate(day.created_at),
          title: `Day ${day.dayNumber}`,
          slos: day.questions?.map((q: any) => `Q${q.questionNumber}: ${q.questionText}`).join(', ') || '',
          targetTime: `${day.totalQuestions * 15} Mins`, // 15 mins per question
          status: day.status === 'verified' ? 'completed' :
                  day.status === 'completed' ? 'completed' :
                  day.status === 'in_progress' ? 'in_progress' :
                  day.status === 'missed' ? 'missed' : 'pending',
          createdAt: day.created_at,
          updatedAt: day.updated_at,
          pendingDays: 0,
          pendingHistory: [],
          lastSessionId: day.id,
          interactionScore: null,
          attended: day.status === 'completed',
          mergedWithToday: false,
          questions: day.questions || [], // Store full question objects
          totalQuestions: day.totalQuestions,
          completedQuestions: day.completedQuestions,
          locked: false
        }
      }
      
      // Find the previous day's status
      const previousDay = sortedDays.find(d => d.dayNumber === day.dayNumber - 1)
      const previousDayCompleted = previousDay && 
        (previousDay.status === 'completed' || previousDay.status === 'verified')
      
      // Day is locked if previous day is not completed and current day is pending
      const isLocked = !previousDayCompleted && day.status === 'pending'
      
      return {
        id: day.id,
        studentId,
        dayNumber: day.dayNumber,
        date: formatDate(day.created_at),
        title: `Day ${day.dayNumber}`,
        slos: day.questions?.map((q: any) => `Q${q.questionNumber}: ${q.questionText}`).join(', ') || '',
        targetTime: `${day.totalQuestions * 15} Mins`, // 15 mins per question
        status: day.status === 'verified' ? 'completed' :
                day.status === 'completed' ? 'completed' :
                day.status === 'in_progress' ? 'in_progress' :
                day.status === 'missed' ? 'missed' : 'pending',
        createdAt: day.created_at,
        updatedAt: day.updated_at,
        pendingDays: 0,
        pendingHistory: [],
        lastSessionId: day.id,
        interactionScore: null,
        attended: day.status === 'completed',
        mergedWithToday: false,
        questions: day.questions || [], // Store full question objects
        totalQuestions: day.totalQuestions,
        completedQuestions: day.completedQuestions,
        locked: isLocked
      }
    })
  }, [])

  // Format date for display
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  // Add uploaded document
  const addUploadedDoc = useCallback((fileName: string) => {
    setUploadedDocs(prev => [...prev, fileName])
  }, [])

  // Create study plan from uploaded documents (V3 - supports both topics and questions)
  const createStudyPlanFromDocs = useCallback(async (content: string[], contentType: 'topics' | 'questions' = 'topics') => {
    console.log('[STUDY PLAN DEBUG] createStudyPlanFromDocs called')
    console.log('[STUDY PLAN DEBUG] Content type:', contentType)
    console.log('[STUDY PLAN DEBUG] Content count:', content.length)
    console.log('[STUDY PLAN DEBUG] API_BASE:', API_BASE)
    console.log('[STUDY PLAN DEBUG] studentId:', studentId)
    
    try {
      const url = `${API_BASE}/study-plans`
      const headers = {
        'Content-Type': 'application/json',
        'X-Student-Id': studentId
      }
      
      const body: any = {
        title: contentType === 'questions' ? 'Question Study Plan from Uploads' : 'Study Plan from Uploads',
        description: 'Generated from uploaded documents'
      }
      
      if (contentType === 'questions') {
        body.questions = content
        body.planType = 'question'
      } else {
        body.topics = content.map(t => ({ title: t }))
        body.planType = 'topic'
      }
      
      console.log('[STUDY PLAN DEBUG] Creating study plan at:', url)
      console.log('[STUDY PLAN DEBUG] Request method: POST')
      console.log('[STUDY PLAN DEBUG] Request headers:', headers)
      console.log('[STUDY PLAN DEBUG] Request body:', body)
      
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(body)
      })

      console.log('[STUDY PLAN DEBUG] Response status:', response.status)
      console.log('[STUDY PLAN DEBUG] Response ok:', response.ok)
      
      if (!response.ok) {
        const errorText = await response.text()
        console.error('[STUDY PLAN DEBUG] Response not ok. Status:', response.status)
        console.error('[STUDY PLAN DEBUG] Response text:', errorText)
        throw new Error('Failed to create study plan')
      }

      const data = await response.json()
      console.log('[STUDY PLAN DEBUG] Response data:', data)
      
      if (data.success) {
        console.log('[STUDY PLAN DEBUG] Study plan created successfully')
        console.log('[STUDY PLAN DEBUG] Calling fetchStudyPlans to refresh')
        // Refresh study plans after creation
        await fetchStudyPlans()
        console.log('[STUDY PLAN DEBUG] fetchStudyPlans completed')
        return data.data
      } else {
        console.error('[STUDY PLAN DEBUG] Study plan creation returned success:false')
        console.error('[STUDY PLAN DEBUG] Response:', data)
        throw new Error(data.error || 'Failed to create study plan')
      }
    } catch (err) {
      console.error('[STUDY PLAN DEBUG] Error creating study plan:', err)
      console.error('[STUDY PLAN DEBUG] Error message:', err instanceof Error ? err.message : String(err))
      console.error('[STUDY PLAN DEBUG] Error stack:', err instanceof Error ? err.stack : 'No stack trace')
      console.error('[STUDY PLAN DEBUG] Full error object:', JSON.stringify(err, Object.getOwnPropertyNames(err), 2))
      if (err instanceof Error && 'response' in err) {
        console.error('[STUDY PLAN DEBUG] Error response:', (err as any).response)
      }
      throw err
    }
  }, [studentId, fetchStudyPlans])

  // Start learning session (voice tutor) - opens vibelearn_voice_page11.html
  const startLearningSession = useCallback(async (rowId: string) => {
    try {
      setActiveSessionRowId(rowId)
      
      // Find the row with the matching ID to get topics
      const row = studyRows.find(r => r.id === rowId)
      if (!row) {
        throw new Error('Task not found')
      }

      // Extract topics from SLOS (topics are stored in slos field)
      const topics = row.slos.split(',').map(t => t.trim()).filter(t => t)
      const questions = row.questions || []

      // Update task status to in_progress
      await updateTaskStatus(rowId, 'in_progress')

      // Open voice tutor page with topics
      const voiceTutorUrl = 'http://localhost:5173/vibelearn_voice_page11.html'
      
      // Store topics in sessionStorage for the voice tutor to retrieve
      sessionStorage.setItem('studyPlanTopics', JSON.stringify(topics))
      sessionStorage.setItem('studyPlanTaskId', rowId)
      sessionStorage.setItem('studyPlanStudentId', studentId)
      sessionStorage.setItem('vibelearn_voice_tutor_context', JSON.stringify({
        studentId,
        sessionId: `study-plan-${rowId}-${Date.now()}`,
        sessionType: 'question_practice',
        startTime: new Date().toISOString(),
        planTitle: 'Today\'s Study Plan',
        dayNumber: row.dayNumber,
        questionText: questions.map((question: any) => question.questionText).filter(Boolean).join('\n'),
        dailyGoal: {
          questionNumbers: questions.map((question: any) => question.questionNumber).filter(Boolean),
          questionCount: row.totalQuestions || questions.length || topics.length,
          topic: topics[0] || 'today\'s study material',
          estimatedMinutes: Number.parseInt(row.targetTime, 10) || 30
        }
      }))

      // Open voice tutor in new tab
      window.open(voiceTutorUrl, '_blank')
      
      return { success: true, topics }
    } catch (err) {
      console.error('Error starting learning session:', err)
      setActiveSessionRowId(null)
      throw err
    }
  }, [studentId, studyRows, transformTasksToRows])

  // Update task status after voice tutor completion (V2 - individual voice scores)
  const updateTaskStatus = useCallback(async (taskId: string, status: string, voiceScores?: any, sessionData?: any) => {
    try {
      const response = await fetch(`${API_BASE}/study-plans/tasks/${taskId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Student-Id': studentId
        },
        body: JSON.stringify({
          status,
          voiceScores: voiceScores || {
            knowledge: 0,
            speaking: 0,
            accuracy: 0,
            confidence: 0,
            final: 0
          },
          sessionData
        })
      })

      if (!response.ok) {
        throw new Error('Failed to update task status')
      }

      const data = await response.json()
      if (data.success) {
        // Refresh study plans to get updated status
        await fetchStudyPlans()
        setActiveSessionRowId(null)
        return data.data
      }
    } catch (err) {
      console.error('Error updating task status:', err)
      throw err
    }
  }, [studentId, fetchStudyPlans])

  // Calculate progress report
  const progressReport: ProgressReport = {
    totalTasks: studyRows.length,
    completedTasks: studyRows.filter(row => row.status === 'completed').length,
    pendingTasks: studyRows.filter(row => row.status === 'pending').length,
    missedTasks: studyRows.filter(row => row.status === 'missed').length,
    completionRate: studyRows.length > 0 
      ? Math.round((studyRows.filter(row => row.status === 'completed').length / studyRows.length) * 100)
      : 0,
    streakDays: calculateStreak(studyRows),
    // Question-based plan specific metrics
    totalQuestions: studyRows.reduce((sum, row) => sum + (row.totalQuestions || 0), 0),
    completedQuestions: studyRows.reduce((sum, row) => sum + (row.completedQuestions || 0), 0),
    accuracyRate: calculateAccuracyRate(studyRows),
    averageTimePerQuestion: calculateAverageTimePerQuestion(studyRows)
  }

  // Calculate accuracy rate for question-based plans
  function calculateAccuracyRate(rows: StudyPlanRow[]): number {
    const questionBasedRows = rows.filter(row => row.questions && row.questions.length > 0)
    if (questionBasedRows.length === 0) return 0
    
    let totalCorrect = 0
    let totalAttempts = 0
    
    questionBasedRows.forEach(row => {
      if (row.questions) {
        row.questions.forEach((q: any) => {
          if (q.correctCount !== undefined && q.attemptCount !== undefined) {
            totalCorrect += q.correctCount
            totalAttempts += q.attemptCount
          }
        })
      }
    })
    
    return totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0
  }

  // Calculate average time per question
  function calculateAverageTimePerQuestion(rows: StudyPlanRow[]): number {
    const questionBasedRows = rows.filter(row => row.questions && row.questions.length > 0)
    if (questionBasedRows.length === 0) return 0
    
    let totalTime = 0
    let totalQuestions = 0
    
    questionBasedRows.forEach(row => {
      if (row.questions) {
        row.questions.forEach((q: any) => {
          if (q.timeSpentSeconds !== undefined) {
            totalTime += q.timeSpentSeconds
            totalQuestions += 1
          }
        })
      }
    })
    
    return totalQuestions > 0 ? Math.round(totalTime / totalQuestions) : 0
  }

  // Calculate makeup notice
  const makeupNotice = studyRows.some(row => row.status === 'missed')
    ? 'You have missed tasks. Complete them today to stay on track.'
    : null

  // Calculate streak days
  function calculateStreak(rows: StudyPlanRow[]): number {
    const completedRows = rows.filter(row => row.status === 'completed')
    if (completedRows.length === 0) return 0
    
    let streak = 0
    const today = new Date()
    
    for (let i = 0; i < completedRows.length; i++) {
      const rowDate = new Date(completedRows[i].date)
      const diffDays = Math.floor((today.getTime() - rowDate.getTime()) / (1000 * 60 * 60 * 24))
      
      if (diffDays === streak) {
        streak++
      } else {
        break
      }
    }
    
    return streak
  }

  // Fetch study plans on mount (removed to prevent duplicate calls - handled by fetchDashboardData)
  // useEffect(() => {
  //   fetchStudyPlans()
  // }, [fetchStudyPlans])

  // Fetch daily motivation
  const fetchDailyMotivation = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/study-plans/motivation/daily`, {
        headers: {
          'Content-Type': 'application/json',
          'X-Student-Id': studentId
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setDailyMotivation(data.data)
        }
      }
    } catch (error) {
      console.error('Failed to fetch daily motivation:', error)
    }
  }, [studentId])

  // Fetch study tip
  const fetchStudyTip = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/study-plans/motivation/tip`, {
        headers: {
          'Content-Type': 'application/json',
          'X-Student-Id': studentId
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setStudyTip(data.data)
        }
      }
    } catch (error) {
      console.error('Failed to fetch study tip:', error)
    }
  }, [studentId])

  // Fetch user progress
  const fetchUserProgress = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/study-plans/progress/summary`, {
        headers: {
          'Content-Type': 'application/json',
          'X-Student-Id': studentId
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setUserProgress(data.data)
          setWeakSubjects(data.data.weakSubjects || [])
          setStrongSubjects(data.data.strongSubjects || [])
        }
      }
    } catch (error) {
      console.error('Failed to fetch user progress:', error)
    }
  }, [studentId])

  // Fetch enhanced dashboard data
  const fetchDashboardData = useCallback(async () => {
    await Promise.all([
      fetchStudyPlans(),
      fetchDailyMotivation(),
      fetchStudyTip(),
      fetchUserProgress()
    ])
  }, [fetchStudyPlans, fetchDailyMotivation, fetchStudyTip, fetchUserProgress])

  // Fetch enhanced dashboard data on mount
  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  return {
    studyRows,
    uploadedDocs,
    addUploadedDoc,
    createStudyPlanFromDocs,
    startLearningSession,
    updateTaskStatus,
    makeupNotice,
    progressReport,
    activeSessionRowId,
    isLoading,
    error,
    refreshStudyPlans: fetchStudyPlans,
    refreshDashboardData: fetchDashboardData,
    // Enhanced dashboard features
    dailyMotivation,
    studyTip,
    aiSuggestions,
    userProgress,
    weakSubjects,
    strongSubjects
  }
}
