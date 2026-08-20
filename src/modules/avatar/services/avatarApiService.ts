import type { AvatarGender, AvatarSettings } from '../types/avatarTypes'

export interface AvatarApiPayload {
  question: string
  prompt: string
  message: string
  mode: AvatarSettings['mode']
  language: AvatarSettings['language']
  gender: AvatarGender
}

function extractAnswer(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') return null
  const data = payload as Record<string, unknown>

  if (typeof data.answer === 'string' && data.answer.trim()) return data.answer.trim()
  if (typeof data.response === 'string' && data.response.trim()) return data.response.trim()
  if (typeof data.message === 'string' && data.message.trim()) return data.message.trim()
  if (typeof data.text === 'string' && data.text.trim()) return data.text.trim()
  if (typeof data.output === 'string' && data.output.trim()) return data.output.trim()

  if (data.data && typeof data.data === 'object') {
    const nested = extractAnswer(data.data)
    if (nested) return nested
  }

  if (Array.isArray(data.choices) && data.choices[0] && typeof data.choices[0] === 'object') {
    const choice = data.choices[0] as Record<string, unknown>
    if (choice.message && typeof choice.message === 'object') {
      const content = (choice.message as Record<string, unknown>).content
      if (typeof content === 'string' && content.trim()) return content.trim()
    }
    if (typeof choice.text === 'string' && choice.text.trim()) return choice.text.trim()
  }

  return null
}

export async function callAvatarAiApi(
  question: string,
  settings: AvatarSettings,
  gender: AvatarGender
): Promise<string> {
  const apiUrl = import.meta.env.VITE_AI_API_URL
  const apiKey = import.meta.env.VITE_AI_API_KEY

  if (!apiUrl) {
    throw new Error('AI API URL is not configured.')
  }

  const body: AvatarApiPayload = {
    question,
    prompt: question,
    message: question,
    mode: settings.mode,
    language: settings.language,
    gender,
  }

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(apiKey ? { Authorization: `Bearer ${apiKey}`, 'x-api-key': apiKey } : {}),
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const errorText = await response.text().catch(() => '')
    throw new Error(errorText || `AI API failed with status ${response.status}`)
  }

  const contentType = response.headers.get('content-type') ?? ''
  if (contentType.includes('application/json')) {
    const payload = await response.json()
    const answer = extractAnswer(payload)
    if (answer) return answer
    throw new Error('AI API returned JSON without a recognizable answer field.')
  }

  const text = (await response.text()).trim()
  if (text) return text
  throw new Error('AI API returned an empty response.')
}
