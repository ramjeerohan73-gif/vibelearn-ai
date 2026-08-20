import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { firestoreDb } from '../lib/firebase'

export type SyncedAiSettings = {
  language: 'auto' | 'english' | 'urdu' | 'hindi'
  personality: 'teacher' | 'friend' | 'mentor'
  voiceSpeed: 'slow' | 'normal' | 'fast'
  voiceStyle: 'friendly' | 'professional' | 'energetic' | 'calm'
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  explanationStyle: 'Short' | 'Detailed' | 'Step-by-Step'
}

export const defaultAiSettings: SyncedAiSettings = {
  language: 'auto',
  personality: 'teacher',
  voiceSpeed: 'normal',
  voiceStyle: 'friendly',
  difficulty: 'Beginner',
  explanationStyle: 'Step-by-Step',
}

const storageKey = 'vibelearn_ai_settings'

export function getLocalAiSettings(): SyncedAiSettings {
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey) || '{}') as Partial<SyncedAiSettings>
    return { ...defaultAiSettings, ...parsed }
  } catch {
    return defaultAiSettings
  }
}

export async function saveAiSettings(uid: string | null, settings: SyncedAiSettings) {
  localStorage.setItem(storageKey, JSON.stringify(settings))
  window.dispatchEvent(new CustomEvent('vibelearn-ai-settings', { detail: settings }))
  if (firestoreDb && uid) {
    await setDoc(doc(firestoreDb, 'users', uid, 'settings', 'ai'), {
      ...settings,
      updatedAt: serverTimestamp(),
    }, { merge: true })
  }
}

export async function loadAiSettings(uid: string | null) {
  if (!firestoreDb || !uid) return getLocalAiSettings()
  const snapshot = await getDoc(doc(firestoreDb, 'users', uid, 'settings', 'ai'))
  const settings = snapshot.exists()
    ? { ...defaultAiSettings, ...(snapshot.data() as Partial<SyncedAiSettings>) }
    : getLocalAiSettings()
  localStorage.setItem(storageKey, JSON.stringify(settings))
  return settings
}

export function subscribeLocalAiSettings(callback: (settings: SyncedAiSettings) => void) {
  const handler = (event: Event) => {
    callback((event as CustomEvent<SyncedAiSettings>).detail ?? getLocalAiSettings())
  }
  window.addEventListener('vibelearn-ai-settings', handler)
  window.addEventListener('storage', handler)
  return () => {
    window.removeEventListener('vibelearn-ai-settings', handler)
    window.removeEventListener('storage', handler)
  }
}
