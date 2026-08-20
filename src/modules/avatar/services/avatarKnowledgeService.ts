import { avatarKnowledgeDataset } from '../data/avatarKnowledgeDataset'
import type { KnowledgeEntry } from '../types/avatarTypes'

function tokenize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2)
}

function scoreQuestion(query: string, entry: KnowledgeEntry) {
  const queryTokens = new Set(tokenize(query))
  const haystack = `${entry.question} ${entry.answer} ${entry.tags.join(' ')}`.toLowerCase()
  const tokens = tokenize(haystack)
  if (!queryTokens.size) return 0
  const overlap = tokens.filter((token) => queryTokens.has(token)).length
  return overlap / queryTokens.size
}

export function findDatasetAnswer(question: string): KnowledgeEntry | null {
  const ranked = avatarKnowledgeDataset
    .map((entry) => ({ entry, score: scoreQuestion(question, entry) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)

  const best = ranked[0]
  return best && best.score >= 0.45 ? best.entry : null
}
