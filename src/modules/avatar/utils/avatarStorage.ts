import type { AvatarGender } from '../types/avatarTypes'

const AVATAR_STORAGE_KEY = 'vibelearn_avatar_gender'

export function saveAvatarGender(gender: AvatarGender) {
  sessionStorage.setItem(AVATAR_STORAGE_KEY, gender)
}

export function getStoredAvatarGender(): AvatarGender {
  const stored = sessionStorage.getItem(AVATAR_STORAGE_KEY)
  return stored === 'female' ? 'female' : 'male'
}
