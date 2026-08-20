export interface LocalKnowledgeHit {
  subject: string
  title: string
  answer: string
  score: number
}

interface RawTopic {
  title?: string
  subject?: string
  data?: Record<string, unknown>
}

interface RawDataset {
  subjects?: Record<string, { topics?: RawTopic[] }>
}

const dataUrl = '/data/visualization/all subject data and UI.json'
let cachedTopics: LocalKnowledgeHit[] | null = null

function flattenValue(value: unknown): string[] {
  if (value === null || value === undefined || value === '') return []
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return [String(value)]
  if (Array.isArray(value)) return value.flatMap(flattenValue)
  if (typeof value === 'object') return Object.values(value as Record<string, unknown>).flatMap(flattenValue)
  return []
}

function scoreQuery(query: string, text: string) {
  const words = query.toLowerCase().split(/\s+/).filter((word) => word.length > 2)
  const haystack = text.toLowerCase()
  return words.reduce((score, word) => score + (haystack.includes(word) ? 1 : 0), 0)
}

export async function loadEducationalTopics() {
  if (cachedTopics) return cachedTopics
  const response = await fetch(dataUrl)
  if (!response.ok) throw new Error('Unable to load local educational database.')
  const dataset = (await response.json()) as RawDataset
  cachedTopics = Object.entries(dataset.subjects ?? {}).flatMap(([subject, value]) =>
    (value.topics ?? []).map((topic) => {
      const title = topic.title ?? 'Untitled topic'
      const body = flattenValue(topic.data ?? {}).join('\n')
      return {
        subject: topic.subject ?? subject,
        title,
        answer: body || `${title} is available in the local VibeLearn educational database.`,
        score: 0,
      }
    })
  )
  return cachedTopics
}

export async function searchLocalEducationalContent(question: string) {
  const topics = await loadEducationalTopics()
  const ranked = topics
    .map((topic) => ({ ...topic, score: scoreQuery(question, `${topic.title} ${topic.subject} ${topic.answer}`) }))
    .filter((topic) => topic.score > 0)
    .sort((a, b) => b.score - a.score)

  return ranked[0] ?? null
}
