import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { db } from './firebase'
import { normalizeStudentProfile } from './Data'

export const subscribeToUserProfile = (profile, onValue, onError) =>
  onSnapshot(
    doc(db, profile.collectionKey, profile.docId),
    snapshot =>
      onValue(
        snapshot.exists()
          ? normalizeStudentProfile({ uid: profile.authUid || profile.uid, docId: snapshot.id, ...snapshot.data() })
          : null
      ),
    error => {
      console.warn('Unable to subscribe to user profile.', error)
      onError?.(error)
    }
  )

export const subscribeToStudentProfiles = (onValue, onError) =>
  onSnapshot(
    collection(db, 'students'),
    snapshot => {
      const students = snapshot.docs
        .map(item => normalizeStudentProfile({ uid: item.data().authUid || item.id, docId: item.id, ...item.data() }))
        .filter(Boolean)
      onValue(students)
    },
    error => {
      console.warn('Unable to subscribe to student profiles.', error)
      onError?.(error)
    }
)

export const updateUserProfile = async (profile, payload) => {
  await updateDoc(doc(db, profile.collectionKey, profile.docId), {
    ...payload,
    updatedAt: serverTimestamp(),
  })
}

export const addFeedback = async (feedbackData) => {
  await addDoc(collection(db, 'feedback'), {
    ...feedbackData,
    createdAt: serverTimestamp(),
  })
}

export const subscribeToFeedback = (onValue, onError) =>
  onSnapshot(
    query(collection(db, 'feedback'), orderBy('createdAt', 'desc')),
    snapshot => {
      const feedback = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate()?.toISOString() || new Date().toISOString(),
      }))
      onValue(feedback)
    },
    error => {
      console.warn('Unable to subscribe to feedback.', error)
      onError?.(error)
    }
  )
