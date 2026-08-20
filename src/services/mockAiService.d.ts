export interface SmartUsernamePayload {
  username: string
  confidence: number
  input: { age: number; type: string; gender: string }
}

export interface PastPaperQuestion {
  id: string
  title: string
  difficulty: string
  references: string[]
  insight: string
}

export interface PastPaperPayload {
  subject: string
  grade: string
  board: string
  recurringQuestions: PastPaperQuestion[]
}

export interface TestQuestion {
  id: string
  marks: number
  prompt: string
}

export interface TestPayload {
  title: string
  context: string
  questions: TestQuestion[]
}

export interface StarPayload {
  stars: number
  label: string
  recommendation: string
}

export function generateSmartUsername(age: number, type: string, gender: string): SmartUsernamePayload
export function analyzePastPapers(subject: string, grade: string, board: string): PastPaperPayload
export function generateRigorousTest(inputContext: string): TestPayload
export function processTaskStars(activityLogs: unknown[]): StarPayload
export function generateTutorFeedback(activityLogs: unknown[], subject?: string): { summary: string; rating: StarPayload }
