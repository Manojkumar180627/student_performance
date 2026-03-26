import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth'
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore'
import { ADMIN_ACCOUNT, createUserProfileData, normalizeStudentProfile } from './Data'
import { auth, db, googleProvider } from './firebase'

const DOMAIN = 'bitsathy.ac.in'
const getCollectionName = role => (role === 'admin' ? 'admins' : 'students')
const DEPT_CODES = {
  al: 'AIML',
  ad: 'AIDS',
  cs: 'CSE',
  it: 'IT',
  ec: 'ECE',
  ee: 'EEE',
  me: 'MECH',
  ce: 'CIVIL',
  mc: 'MCA',
  mb: 'MBA',
}

let firestoreDisabled = false

const toTitleCase = value =>
  String(value || '')
    .split(/[._-]+/)
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')

export const normalizeBitsathyEmail = email => String(email || '').trim().toLowerCase()

export const validateBitsathyEmail = email => {
  const normalized = normalizeBitsathyEmail(email)
  const parts = normalized.split('@')
  return parts.length === 2 && parts[0].length > 0 && parts[1] === DOMAIN
}

export const parseBitsathyIdentity = email => {
  const normalized = normalizeBitsathyEmail(email)
  if (!validateBitsathyEmail(normalized)) {
    throw new Error(`Only @${DOMAIN} email addresses are allowed.`)
  }

  const localPart = normalized.split('@')[0]
  const studentMatch = localPart.match(/^([a-z]+)\.([a-z]{2})(\d{2})$/i)

  if (studentMatch) {
    const [, rawName, deptCode, joinedYear] = studentMatch
    const normalizedDeptCode = deptCode.toLowerCase()
    if (!DEPT_CODES[normalizedDeptCode]) {
      throw new Error('Use a valid student email like naveen.al23@bitsathy.ac.in.')
    }
    return {
      role: 'student',
      email: normalized,
      localPart,
      name: toTitleCase(rawName),
      dept: DEPT_CODES[normalizedDeptCode],
      joinedYear: `20${joinedYear}`,
      batch: `20${joinedYear}-20${Number(joinedYear) + 4}`,
      reg: `${joinedYear}${normalizedDeptCode.toUpperCase()}`,
      usernameSlug: localPart,
    }
  }

  if (/^[a-z0-9]+(?:[._-][a-z0-9]+)*$/i.test(localPart)) {
    return {
      role: 'admin',
      email: normalized,
      localPart,
      name: toTitleCase(localPart),
      dept: 'Administration',
      joinedYear: null,
      batch: null,
      reg: ADMIN_ACCOUNT.reg,
      usernameSlug: localPart,
    }
  }

  throw new Error(
    'Student email must follow name.deptyear like naveen.al23@bitsathy.ac.in. Admin email should be plain name@bitsathy.ac.in.'
  )
}

const ensureUniqueAdminSlug = async (usernameSlug, uid) => {
  const existing = await getDoc(doc(db, 'admins', usernameSlug))
  if (existing.exists() && existing.data()?.authUid !== uid) {
    throw new Error('This admin name is already registered. Use a different admin email.')
  }
}

const buildFirestoreProfile = (firebaseUser, identity, existing = {}) => ({
  ...createUserProfileData({
    uid: firebaseUser.uid,
    identity,
    existing,
  }),
  updatedAt: serverTimestamp(),
})

const buildLocalProfile = (firebaseUser, identity, existing = {}) =>
  normalizeStudentProfile({
    ...createUserProfileData({
      uid: firebaseUser.uid,
      identity,
      existing,
    }),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  })

export const getFirestoreIssueMessage = error => {
  const code = String(error?.code || '')
  const message = String(error?.message || '')

  if (message.includes("Database '(default)' not found") || code === 'not-found') {
    return 'Firestore database is not created yet. Open Firebase Console, create Firestore Database, and then sign in again.'
  }
  if (code === 'permission-denied' || message.includes('Missing or insufficient permissions')) {
    return 'Firestore rules are blocking access to the admins or students collections. Publish rules that allow signed-in users to read and write their own document.'
  }
  if (code === 'unavailable' || message.includes('offline') || message.includes('client is offline')) {
    return 'Firestore is unavailable right now. Check your internet connection and Firebase project setup.'
  }

  return 'Firestore sync failed. Check that Firestore Database exists and that your rules allow access to the admins and students collections.'
}

const withSyncWarning = (profile, error) => ({
  ...profile,
  syncWarning: getFirestoreIssueMessage(error),
  syncStatus: 'fallback',
})

const shouldDisableFirestore = error => {
  const code = String(error?.code || '')
  const message = String(error?.message || '')
  return (
    code === 'unavailable' ||
    code === 'failed-precondition' ||
    code === 'not-found' ||
    message.includes("Database '(default)' not found") ||
    message.includes('offline') ||
    message.includes('client is offline')
  )
}

export const loadUserProfile = async uid => {
  if (firestoreDisabled) return null
  const [adminSnapshot, studentSnapshot] = await Promise.all([
    getDocs(query(collection(db, 'admins'), where('authUid', '==', uid), limit(1))),
    getDocs(query(collection(db, 'students'), where('authUid', '==', uid), limit(1))),
  ])

  const match = adminSnapshot.docs[0] || studentSnapshot.docs[0]
  if (!match) return null
  return normalizeStudentProfile({ uid, docId: match.id, ...match.data() })
}

export const ensureUserProfile = async firebaseUser => {
  const identity = parseBitsathyIdentity(firebaseUser.email)
  const collectionName = getCollectionName(identity.role)
  const profileRef = doc(db, collectionName, identity.usernameSlug)
  if (firestoreDisabled) {
    return buildLocalProfile(firebaseUser, identity)
  }
  try {
    const existing = await getDoc(profileRef)
    if (existing.exists()) {
      const existingData = existing.data()
      const normalized = normalizeStudentProfile({ uid: firebaseUser.uid, docId: identity.usernameSlug, ...existingData })
      const merged = buildFirestoreProfile(firebaseUser, identity, normalized)
      await setDoc(profileRef, merged, { merge: true })
      return normalizeStudentProfile({ uid: firebaseUser.uid, docId: identity.usernameSlug, ...normalized, ...identity })
    }

    if (identity.role === 'admin') {
      await ensureUniqueAdminSlug(identity.usernameSlug, firebaseUser.uid)
    }

    const profile = {
      ...buildFirestoreProfile(firebaseUser, identity),
      createdAt: serverTimestamp(),
    }
    await setDoc(profileRef, profile)
    return normalizeStudentProfile({ uid: firebaseUser.uid, docId: identity.usernameSlug, ...profile, createdAt: new Date().toISOString() })
  } catch (error) {
    if (shouldDisableFirestore(error)) {
      firestoreDisabled = true
    }
    console.error('Firestore profile sync failed:', error)
    return withSyncWarning(buildLocalProfile(firebaseUser, identity), error)
  }
}

export const signInWithEmailFlow = async (email, password) => {
  const credential = await signInWithEmailAndPassword(auth, normalizeBitsathyEmail(email), password)
  return ensureUserProfile(credential.user)
}

export const signUpWithEmailFlow = async (email, password) => {
  const identity = parseBitsathyIdentity(email)
  const credential = await createUserWithEmailAndPassword(auth, normalizeBitsathyEmail(email), password)
  if (firestoreDisabled) {
    return buildLocalProfile(credential.user, identity)
  }
  try {
    if (identity.role === 'admin') {
      await ensureUniqueAdminSlug(identity.usernameSlug, credential.user.uid)
    }
    const profile = {
      ...buildFirestoreProfile(credential.user, identity),
      createdAt: serverTimestamp(),
    }
    await setDoc(doc(db, getCollectionName(identity.role), identity.usernameSlug), profile)
    return normalizeStudentProfile({ uid: credential.user.uid, docId: identity.usernameSlug, ...profile, createdAt: new Date().toISOString() })
  } catch (error) {
    if (shouldDisableFirestore(error)) {
      firestoreDisabled = true
    }
    console.error('Firestore account initialization failed:', error)
    return withSyncWarning(buildLocalProfile(credential.user, identity), error)
  }
}

export const signInWithGoogleFlow = async () => {
  try {
    const credential = await signInWithPopup(auth, googleProvider)
    return await ensureUserProfile(credential.user)
  } catch (error) {
    if (auth.currentUser) {
      await signOut(auth).catch(() => {})
    }
    throw error
  }
}

export const signOutFlow = () => signOut(auth)
