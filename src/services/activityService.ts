import { supabase } from '../lib/supabase'

const db = supabase as any

export async function trackStudentActivity(input: {
  studentId: string
  classId?: string | null
  campusId?: string | null
  subject: string
  topic: string
  activityType: string
  score?: number | null
  timeSpent?: number | null
}) {
  if (!db) return
  const { error } = await db.from('student_activity').insert({
    student_id: input.studentId,
    class_id: input.classId ?? null,
    campus_id: input.campusId ?? null,
    subject: input.subject,
    topic: input.topic,
    activity_type: input.activityType,
    score: input.score ?? null,
    time_spent: input.timeSpent ?? null,
  })
  if (error) throw error
}

export async function saveConversation(input: {
  userId?: string | null
  question: string
  answer: string
  language: string
  personality: string
}) {
  if (!db) return null
  const searchText = `${input.question} ${input.answer}`.toLowerCase()
  const { data, error } = await db
    .from('conversation_memory')
    .insert({
      user_id: input.userId ?? null,
      question: input.question,
      answer: input.answer,
      language: input.language,
      personality: input.personality,
      search_text: searchText,
    })
    .select('id')
    .single()
  if (error) throw error
  return data.id as string
}

export async function findCachedConversation(question: string) {
  if (!db) return null
  const words = question.toLowerCase().split(/\s+/).filter((word) => word.length > 3).slice(0, 8)
  if (!words.length) return null
  const { data, error } = await db
    .from('conversation_memory')
    .select('id,question,answer,language,personality,created_at')
    .textSearch('search_text', words.join(' | '), { type: 'websearch' })
    .limit(1)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function saveNotebookEntry(input: { userId: string; title: string; content: string; sourceConversationId?: string | null }) {
  if (!db) return
  const { error } = await db.from('notebook_entries').insert({
    user_id: input.userId,
    title: input.title,
    content: input.content,
    source_conversation_id: input.sourceConversationId ?? null,
  })
  if (error) throw error
}
