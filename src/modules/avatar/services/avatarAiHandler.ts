import type { AvatarAiResponse, AvatarGender, AvatarSettings } from '../types/avatarTypes'
import { callAvatarAiApi } from './avatarApiService'
import { findCachedAnswer, saveCachedAnswer } from './avatarCacheService'
import { findDatasetAnswer } from './avatarKnowledgeService'

const pendingRequests = new Map<string, Promise<AvatarAiResponse>>()

function detectLanguage(text: string): 'urdu' | 'english' {
  return /[\u0600-\u06FF]/.test(text) ? 'urdu' : 'english'
}

function applyModeAndLanguage(answer: string, question: string, settings: AvatarSettings) {
  const detected = settings.language === 'auto' ? detectLanguage(question) : settings.language
  if (detected === 'urdu' && !/[\u0600-\u06FF]/.test(answer)) {
    return `Yeh ek acha sawal hai. ${answer}`
  }
  if (settings.mode === 'friend') {
    return detected === 'urdu'
      ? `Bilkul! ${answer} Agar aur kuch poochna ho to bataiye.`
      : `Hey! ${answer} I'm here if you want to explore more.`
  }
  return answer
}

export async function askAvatarAi(
  question: string,
  settings: AvatarSettings,
  gender: AvatarGender
): Promise<AvatarAiResponse> {
  const cleanQuestion = question.trim()
  if (!cleanQuestion) {
    return { answer: 'Please ask a question so I can help you learn.', source: 'dataset', latencyMs: 0 }
  }

  const cacheKey = `${settings.mode}:${settings.language}:${gender}:${cleanQuestion.toLowerCase()}`
  const pending = pendingRequests.get(cacheKey)
  if (pending) return pending

  const task = (async () => {
    const started = performance.now()

    const datasetHit = findDatasetAnswer(cleanQuestion)
    if (datasetHit) {
      const answer = applyModeAndLanguage(datasetHit.answer, cleanQuestion, settings)
      return { answer, source: 'dataset' as const, latencyMs: performance.now() - started }
    }

    const cacheHit = findCachedAnswer(cleanQuestion)
    if (cacheHit) {
      const answer = applyModeAndLanguage(cacheHit.answer, cleanQuestion, settings)
      return { answer, source: 'cache' as const, latencyMs: performance.now() - started }
    }

    const apiAnswer = await callAvatarAiApi(cleanQuestion, settings, gender)
    const answer = applyModeAndLanguage(apiAnswer, cleanQuestion, settings)
    saveCachedAnswer(cleanQuestion, answer)
    return { answer, source: 'api' as const, latencyMs: performance.now() - started }
  })()

  pendingRequests.set(cacheKey, task)
  try {
    return await task
  } finally {
    pendingRequests.delete(cacheKey)
  }
}
