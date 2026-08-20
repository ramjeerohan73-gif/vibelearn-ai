import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth'
import { collection, doc, getDoc, getDocs, query, QueryDocumentSnapshot, serverTimestamp, setDoc, where } from 'firebase/firestore'
import { firebaseAuth, firestoreDb } from '../lib/firebase'
import type { AppRole, AuthSessionState, FirestoreUser, UserProfile, VerificationInput, UsernameCreationInput } from '../types/auth'

export const emptyAuthSession: AuthSessionState = {
  firebaseUid: null,
  email: null,
  role: null,
  accessMode: 'limited',
  firestoreUser: null,
  userProfile: null,
  isGuest: false,
  needsVerification: false,
  needsUsername: false,
}

async function ensureLocalPersistence() {
  if (firebaseAuth) await setPersistence(firebaseAuth, browserLocalPersistence)
}

async function getFirestoreUser(uid: string): Promise<FirestoreUser | null> {
  if (!firestoreDb) return null
  
  const docSnap = await getDoc(doc(firestoreDb, 'users', uid))
  if (!docSnap.exists()) return null
  
  const data = docSnap.data()
  return {
    id: docSnap.id,
    email: data.email || '',
    role: data.role || 'student',
    campusId: data.campusId || '',
    classId: data.classId || '',
    sectionId: data.sectionId || '',
    secretCode: data.secretCode || '',
    verified: data.verified || false,
    createdAt: data.createdAt || '',
    lastLogin: data.lastLogin || null,
    parentEmail: data.parentEmail || undefined,
  }
}

async function getUserProfile(uid: string): Promise<UserProfile | null> {
  if (!firestoreDb) return null
  
  const docSnap = await getDoc(doc(firestoreDb, 'profiles', uid))
  if (!docSnap.exists()) return null
  
  const data = docSnap.data()
  return {
    uid: docSnap.id,
    username: data.username || '',
    interest: data.interest || '',
    gender: data.gender || 'other',
    createdAt: data.createdAt || '',
  }
}

async function buildSession(firebaseUser: User | null): Promise<AuthSessionState> {
  if (!firebaseUser) return emptyAuthSession
  
  const firestoreUser = await getFirestoreUser(firebaseUser.uid)
  const userProfile = await getUserProfile(firebaseUser.uid)
  
  if (!firestoreUser) {
    return {
      firebaseUid: firebaseUser.uid,
      email: firebaseUser.email,
      role: null,
      accessMode: 'limited',
      firestoreUser: null,
      userProfile: null,
      isGuest: false,
      needsVerification: false,
      needsUsername: false,
    }
  }
  
  const needsUsername = !userProfile
  const needsVerification = !firestoreUser.verified
  
  return {
    firebaseUid: firebaseUser.uid,
    email: firebaseUser.email,
    role: firestoreUser.role,
    accessMode: firestoreUser.verified ? 'full' : 'limited',
    firestoreUser,
    userProfile,
    isGuest: false,
    needsVerification,
    needsUsername,
  }
}

export async function loginWithEmailPassword(email: string, password: string): Promise<AuthSessionState> {
  if (!firebaseAuth) {
    throw new Error('Firebase is not configured. Add VITE_FIREBASE_* environment variables.')
  }
  
  await ensureLocalPersistence()
  const credential = await signInWithEmailAndPassword(firebaseAuth, email, password)
  const session = await buildSession(credential.user)
  
  if (session.firestoreUser && firestoreDb) {
    await setDoc(doc(firestoreDb, 'users', credential.user.uid), {
      lastLogin: serverTimestamp(),
    }, { merge: true })
  }
  
  return session
}

export async function signUpWithEmailPassword(email: string, password: string, role: AppRole): Promise<AuthSessionState> {
  if (!firebaseAuth) {
    throw new Error('Firebase is not configured. Add VITE_FIREBASE_* environment variables.')
  }
  
  await ensureLocalPersistence()
  const credential = await createUserWithEmailAndPassword(firebaseAuth, email, password)
  
  return {
    firebaseUid: credential.user.uid,
    email: credential.user.email,
    role,
    accessMode: 'limited',
    firestoreUser: null,
    userProfile: null,
    isGuest: false,
    needsVerification: true,
    needsUsername: true,
  }
}

export async function verifyInstitution(input: VerificationInput): Promise<AuthSessionState> {
  if (!firebaseAuth?.currentUser) {
    throw new Error('Please login before verifying institution credentials.')
  }

  if (!firestoreDb) {
    throw new Error('Firestore is not configured.')
  }

  const uid = firebaseAuth.currentUser.uid
  const email = firebaseAuth.currentUser.email || ''

  // Query Firestore by email to find the user record
  const usersRef = collection(firestoreDb, 'users')
  const q = query(usersRef, where('email', '==', email))
  const querySnapshot = await getDocs(q)

  if (querySnapshot.empty) {
    throw new Error('No user record found for this email. Please contact your administrator.')
  }

  // Check if any of the records match the provided credentials
  let matchedDoc: QueryDocumentSnapshot | null = null
  querySnapshot.forEach((docSnapshot) => {
    const data = docSnapshot.data()
    if (
      data.campusId === input.campusId &&
      data.classId === input.classId &&
      data.sectionId === input.sectionId &&
      data.secretCode === input.secretCode
    ) {
      matchedDoc = docSnapshot
    }
  })

  if (!matchedDoc) {
    throw new Error('Invalid institution credentials. Please check your campus, class, section, and secret code.')
  }

  // Update the user's Firebase UID document with the matched credentials and verify
  await setDoc(doc(firestoreDb, 'users', uid), {
    email,
    role: matchedDoc.data().role || 'student',
    campusId: input.campusId,
    classId: input.classId,
    sectionId: input.sectionId,
    secretCode: input.secretCode,
    verified: true,
    lastLogin: serverTimestamp(),
  }, { merge: true })

  return buildSession(firebaseAuth.currentUser)
}

export async function createUsername(input: UsernameCreationInput): Promise<AuthSessionState> {
  if (!firebaseAuth?.currentUser) {
    throw new Error('Please login before creating username.')
  }
  
  if (!firestoreDb) {
    throw new Error('Firestore is not configured.')
  }
  
  const uid = firebaseAuth.currentUser.uid
  
  await setDoc(doc(firestoreDb, 'profiles', uid), {
    uid,
    username: input.username,
    interest: input.interest,
    gender: input.gender,
    createdAt: serverTimestamp(),
  })
  
  return buildSession(firebaseAuth.currentUser)
}

export async function saveParentEmail(parentEmail: string): Promise<AuthSessionState> {
  if (!firebaseAuth?.currentUser) {
    throw new Error('Please login before saving parent email.')
  }
  
  if (!firestoreDb) {
    throw new Error('Firestore is not configured.')
  }
  
  const uid = firebaseAuth.currentUser.uid
  
  await setDoc(doc(firestoreDb, 'users', uid), {
    parentEmail,
  }, { merge: true })
  
  return buildSession(firebaseAuth.currentUser)
}

export function createGuestSession(): AuthSessionState {
  return {
    ...emptyAuthSession,
    isGuest: true,
    accessMode: 'limited',
  }
}

export async function logoutFirebase(): Promise<void> {
  localStorage.removeItem('authToken')
  localStorage.removeItem('backendUser')
  return firebaseAuth ? signOut(firebaseAuth) : Promise.resolve()
}

export function watchFirebaseSession(callback: (session: AuthSessionState) => void, onError: (message: string) => void) {
  if (!firebaseAuth) {
    callback(emptyAuthSession)
    return () => undefined
  }

  void ensureLocalPersistence().catch((error: unknown) => {
    onError(error instanceof Error ? error.message : 'Unable to enable persistent login.')
  })

  return onAuthStateChanged(firebaseAuth, (user) => {
    void buildSession(user)
      .then(callback)
      .catch((error: unknown) => {
        onError(error instanceof Error ? error.message : 'Unable to load authenticated session.')
        callback(emptyAuthSession)
      })
  })
}
