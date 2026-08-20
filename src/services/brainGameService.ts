import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { firestoreDb } from '../lib/firebase'

export type BrainGameLevel = {
  id: string
  level: number
  title: string
  type: string
  class: string
  topic: string
  science_concept: string
  story: string
  challenge: {
    type: string
    instruction: string
    [key: string]: unknown
  }
  reward: {
    xp: number
    coins: number
    badge: string
  }
  stars_criteria: {
    '3_stars': string
    '2_stars': string
    '1_star': string
  }
  world_id?: number
  [key: string]: unknown
}

export type BrainGameProgress = {
  currentLevel: number
  coins: number
  totalXP: number
  completedLevels: Record<string, { coins: number; points: number; completionTime: number; completedAt: string; stars: number }>
  badges: string[]
}

export const emptyBrainGameProgress: BrainGameProgress = {
  currentLevel: 1,
  coins: 0,
  totalXP: 0,
  completedLevels: {},
  badges: [],
}

const gameDataUrl = new URL('../data/brain-game.json', import.meta.url).href

export async function loadBrainGameLevels(): Promise<BrainGameLevel[]> {
  const response = await fetch(gameDataUrl)
  const text = await response.text()
  if (!text.trim()) throw new Error('Game JSON is empty. Add the generated 50 levels to src/data/brain-game.json.')
  const parsed = JSON.parse(text) as unknown

  // Handle both structures: direct worlds array or nested under game object
  let worlds: Array<{ world_id: number; levels: unknown[] }>
  const parsedWithGame = parsed as { game?: { worlds?: unknown[] }; worlds?: unknown[] }

  if (parsedWithGame.worlds && Array.isArray(parsedWithGame.worlds)) {
    worlds = parsedWithGame.worlds as Array<{ world_id: number; levels: unknown[] }>
  } else if (parsedWithGame.game?.worlds && Array.isArray(parsedWithGame.game.worlds)) {
    worlds = parsedWithGame.game.worlds as Array<{ world_id: number; levels: unknown[] }>
  } else {
    throw new Error('Invalid game JSON structure: missing worlds array')
  }

  const allLevels: BrainGameLevel[] = []

  for (const world of worlds) {
    if (world.levels && Array.isArray(world.levels)) {
      for (const level of world.levels) {
        const item = level as Record<string, unknown>
        allLevels.push({
          ...item,
          id: String(item.level ?? `level-${allLevels.length + 1}`),
          level: Number(item.level ?? allLevels.length + 1),
          title: String(item.title ?? `Level ${allLevels.length + 1}`),
          type: String(item.type ?? 'quiz'),
          class: String(item.class ?? '5'),
          topic: String(item.topic ?? 'General'),
          science_concept: String(item.science_concept ?? ''),
          story: String(item.story ?? ''),
          challenge: item.challenge as { type: string; instruction: string; [key: string]: unknown } || { type: 'quiz', instruction: '' },
          reward: item.reward as { xp: number; coins: number; badge: string } || { xp: 100, coins: 50, badge: '' },
          stars_criteria: item.stars_criteria as { '3_stars': string; '2_stars': string; '1_star': string } || { '3_stars': '', '2_stars': '', '1_star': '' },
          world_id: world.world_id,
        })
      }
    }
  }

  return allLevels.sort((a, b) => a.level - b.level)
}

export function coinsForSeconds(seconds: number): number {
  if (seconds <= 60) return 100
  if (seconds <= 90) return 50
  return 30
}

export function calculateStars(time: number): number {
  if (time <= 60) return 3
  if (time <= 90) return 2
  return 1
}

export async function loadBrainGameProgress(uid: string | null): Promise<BrainGameProgress> {
  const local = localStorage.getItem(`vibelearn_brain_game_${uid ?? 'guest'}`)
  if (!firestoreDb || !uid) return local ? { ...emptyBrainGameProgress, ...JSON.parse(local) } : emptyBrainGameProgress
  const snapshot = await getDoc(doc(firestoreDb, 'brain_game_progress', uid))
  return snapshot.exists() ? { ...emptyBrainGameProgress, ...(snapshot.data() as BrainGameProgress) } : emptyBrainGameProgress
}

export async function saveBrainGameProgress(uid: string | null, progress: BrainGameProgress) {
  localStorage.setItem(`vibelearn_brain_game_${uid ?? 'guest'}`, JSON.stringify(progress))
  if (firestoreDb && uid) {
    await setDoc(doc(firestoreDb, 'brain_game_progress', uid), { ...progress, updatedAt: serverTimestamp() }, { merge: true })
  }
}
