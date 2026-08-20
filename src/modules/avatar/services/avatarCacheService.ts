import type { CachedResponse } from '../types/avatarTypes'

const CACHE_KEY = 'vibelearn_avatar_ai_cache'
const MAX_CACHE_SIZE = 200

function tokenize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2)
}

function similarityScore(a: string, b: string) {
  const aTokens = new Set(tokenize(a))
  const bTokens = tokenize(b)
  if (!aTokens.size || !bTokens.length) return 0
  const overlap = bTokens.filter((token) => aTokens.has(token)).length
  return overlap / Math.max(aTokens.size, bTokens.length)
}

function readCache(): CachedResponse[] {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return []
    return JSON.parse(raw) as CachedResponse[]
  } catch {
    return []
  }
}

function writeCache(entries: CachedResponse[]) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(entries.slice(0, MAX_CACHE_SIZE)))
  } catch {
    /* ignore quota errors */
  }
}

export function findCachedAnswer(question: string, threshold = 0.62): CachedResponse | null {
  const cache = readCache()
  let best: CachedResponse | null = null
  let bestScore = 0

  for (const entry of cache) {
    const score = similarityScore(question, entry.question)
    if (score > bestScore) {
      bestScore = score
      best = entry
    }
  }

  return bestScore >= threshold ? best : null
}

export function saveCachedAnswer(question: string, answer: string) {
  const cache = readCache().filter((entry) => entry.question !== question)
  cache.unshift({ question, answer, createdAt: Date.now() })
  writeCache(cache)
}
