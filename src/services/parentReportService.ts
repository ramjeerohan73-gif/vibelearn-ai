import {
  collection,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore'
import { firestoreDb } from '../lib/firebase'

export interface WeeklyReportData {
  studentName: string
  weekStart: string
  weekEnd: string
  totalStudySessions: number
  studyPlansCreated: number
  studyPlansCompleted: number
  totalLearningTime: number
  aiVoiceTutorUsage: number
  aiVoiceTutorConversations: number
  questionsAskedToAI: number
  publicSpeakingSessions: number
  publicSpeakingDuration: number
  readingPracticeSessions: number
  overallPlatformActivity: number
  weeklyAchievements: string[]
  improvementTrends: string
  learningConsistency: number
  dailyActiveDays: number
  mostUsedFeature: string
  areasNeedingImprovement: string[]
}

export interface ParentEmailData {
  parentEmail: string
  studentEmail: string
  studentName: string
  weekStart: string
  weekEnd: string
  reportData: WeeklyReportData
}

function toIsoDate(value: unknown): string {
  if (value && typeof value === 'object' && 'toDate' in value && typeof value.toDate === 'function') {
    return value.toDate().toISOString()
  }
  if (typeof value === 'string') return value
  return new Date().toISOString()
}

function getWeekRange(date: Date = new Date()): { start: Date; end: Date } {
  const start = new Date(date)
  start.setDate(start.getDate() - start.getDay()) // Start of week (Sunday)
  start.setHours(0, 0, 0, 0)
  
  const end = new Date(start)
  end.setDate(end.getDate() + 6) // End of week (Saturday)
  end.setHours(23, 59, 59, 999)
  
  return { start, end }
}

async function getStudentActivities(studentId: string, weekStart: Date, weekEnd: Date) {
  if (!firestoreDb) return []
  
  const startTimestamp = Timestamp.fromDate(weekStart)
  const endTimestamp = Timestamp.fromDate(weekEnd)
  
  const activitiesQuery = query(
    collection(firestoreDb, 'student_activity'),
    where('studentId', '==', studentId),
    where('createdAt', '>=', startTimestamp),
    where('createdAt', '<=', endTimestamp),
    orderBy('createdAt', 'desc')
  )
  
  const snapshot = await getDocs(activitiesQuery)
  return snapshot.docs.map(doc => ({
    ...doc.data(),
    id: doc.id,
    createdAt: toIsoDate(doc.data().createdAt),
  }))
}

async function getStudentChats(studentId: string, weekStart: Date, weekEnd: Date) {
  if (!firestoreDb) return []
  
  const startTimestamp = Timestamp.fromDate(weekStart)
  const endTimestamp = Timestamp.fromDate(weekEnd)
  
  const chatQuery = query(
    collection(firestoreDb, 'chat_history'),
    where('studentId', '==', studentId),
    where('createdAt', '>=', startTimestamp),
    where('createdAt', '<=', endTimestamp),
    orderBy('createdAt', 'desc')
  )
  
  const snapshot = await getDocs(chatQuery)
  return snapshot.docs.map(doc => ({
    ...doc.data(),
    id: doc.id,
    createdAt: toIsoDate(doc.data().createdAt),
  }))
}

async function getStudentProfile(studentId: string) {
  if (!firestoreDb) return null
  
  const profileDoc = await getDocs(
    query(collection(firestoreDb, 'profiles'), where('uid', '==', studentId))
  )
  
  if (profileDoc.empty) return null
  
  const data = profileDoc.docs[0].data()
  return {
    username: data.username || 'Student',
    interest: data.interest || '',
    gender: data.gender || 'other',
  }
}

export async function generateWeeklyReport(studentId: string, studentEmail: string): Promise<ParentEmailData | null> {
  if (!firestoreDb) {
    console.warn('Firestore is not configured. Weekly report generation disabled.')
    return null
  }
  
  try {
    // Get student's parent email
    const userDoc = await getDocs(
      query(collection(firestoreDb, 'users'), where('email', '==', studentEmail))
    )
    
    if (userDoc.empty) {
      console.warn('User not found for email:', studentEmail)
      return null
    }
    
    const userData = userDoc.docs[0].data()
    const parentEmail = userData.parentEmail
    
    if (!parentEmail) {
      console.log('No parent email set for student:', studentEmail)
      return null
    }
    
    // Get week range
    const { start: weekStart, end: weekEnd } = getWeekRange()
    
    // Get student profile
    const profile = await getStudentProfile(studentId)
    const studentName = profile?.username || 'Student'
    
    // Get activities and chats
    const activities = await getStudentActivities(studentId, weekStart, weekEnd)
    const chats = await getStudentChats(studentId, weekStart, weekEnd)
    
    // Calculate metrics
    const totalStudySessions = activities.filter(a => a.activityType === 'session').length
    const studyPlansCreated = activities.filter(a => a.activityType === 'study_plan_created').length
    const studyPlansCompleted = activities.filter(a => a.activityType === 'study_plan_completed').length
    const totalLearningTime = activities.reduce((sum, a) => sum + (a.timeSpent || 0), 0)
    const aiVoiceTutorUsage = activities.filter(a => a.activityType === 'voice_tutor').length
    const aiVoiceTutorConversations = chats.filter(c => c.source === 'voice_tutor').length
    const questionsAskedToAI = chats.length
    const publicSpeakingSessions = activities.filter(a => a.activityType === 'public_speaking').length
    const publicSpeakingDuration = activities
      .filter(a => a.activityType === 'public_speaking')
      .reduce((sum, a) => sum + (a.timeSpent || 0), 0)
    const readingPracticeSessions = activities.filter(a => a.activityType === 'reading_practice').length
    const overallPlatformActivity = activities.length
    
    // Calculate daily active days
    const activeDays = new Set(activities.map(a => a.createdAt.split('T')[0])).size
    const learningConsistency = activeDays / 7 // 0 to 1 scale
    
    // Find most used feature
    const featureCounts: Record<string, number> = {}
    activities.forEach(a => {
      featureCounts[a.activityType] = (featureCounts[a.activityType] || 0) + 1
    })
    const mostUsedFeature = Object.entries(featureCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'General Learning'
    
    // Generate achievements
    const weeklyAchievements: string[] = []
    if (totalStudySessions >= 5) weeklyAchievements.push('Consistent Learner - 5+ study sessions')
    if (studyPlansCompleted >= 2) weeklyAchievements.push('Goal Achiever - Completed 2+ study plans')
    if (aiVoiceTutorUsage >= 3) weeklyAchievements.push('AI Explorer - Used Voice Tutor 3+ times')
    if (publicSpeakingSessions >= 2) weeklyAchievements.push('Confident Speaker - 2+ speaking sessions')
    if (learningConsistency >= 0.7) weeklyAchievements.push('Dedicated Student - Active on 5+ days')
    
    // Determine improvement trends
    const avgScore = activities
      .filter(a => a.score !== null && a.score !== undefined)
      .reduce((sum, a) => sum + a.score, 0) / Math.max(activities.filter(a => a.score !== null).length, 1)
    
    let improvementTrends = 'Steady progress'
    if (avgScore > 80) improvementTrends = 'Excellent performance'
    else if (avgScore > 60) improvementTrends = 'Good improvement'
    else if (avgScore > 40) improvementTrends = 'Developing skills'
    
    // Identify areas needing improvement
    const areasNeedingImprovement: string[] = []
    if (totalStudySessions < 3) areasNeedingImprovement.push('Increase study frequency')
    if (studyPlansCompleted < studyPlansCreated && studyPlansCreated > 0) {
      areasNeedingImprovement.push('Complete more study plans')
    }
    if (aiVoiceTutorUsage === 0) areasNeedingImprovement.push('Try AI Voice Tutor for personalized help')
    if (learningConsistency < 0.5) areasNeedingImprovement.push('Maintain consistent daily learning')
    
    const reportData: WeeklyReportData = {
      studentName,
      weekStart: weekStart.toISOString(),
      weekEnd: weekEnd.toISOString(),
      totalStudySessions,
      studyPlansCreated,
      studyPlansCompleted,
      totalLearningTime,
      aiVoiceTutorUsage,
      aiVoiceTutorConversations,
      questionsAskedToAI,
      publicSpeakingSessions,
      publicSpeakingDuration,
      readingPracticeSessions,
      overallPlatformActivity,
      weeklyAchievements,
      improvementTrends,
      learningConsistency: Math.round(learningConsistency * 100),
      dailyActiveDays: activeDays,
      mostUsedFeature: mostUsedFeature.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      areasNeedingImprovement,
    }
    
    return {
      parentEmail,
      studentEmail,
      studentName,
      weekStart: weekStart.toISOString().split('T')[0],
      weekEnd: weekEnd.toISOString().split('T')[0],
      reportData,
    }
  } catch (error) {
    console.error('Failed to generate weekly report:', error)
    return null
  }
}

export async function generateWeeklyReportsForAllStudents(): Promise<ParentEmailData[]> {
  if (!firestoreDb) {
    console.warn('Firestore is not configured. Weekly report generation disabled.')
    return []
  }
  
  try {
    const usersSnapshot = await getDocs(collection(firestoreDb, 'users'))
    const reports: ParentEmailData[] = []
    
    for (const userDoc of usersSnapshot.docs) {
      const userData = userDoc.data()
      
      // Only generate reports for students with parent emails
      if (userData.role === 'student' && userData.parentEmail && userData.email) {
        const report = await generateWeeklyReport(userDoc.id, userData.email)
        if (report) {
          reports.push(report)
        }
      }
    }
    
    return reports
  } catch (error) {
    console.error('Failed to generate weekly reports for all students:', error)
    return []
  }
}
