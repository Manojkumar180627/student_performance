import {
  collection,
  doc,
  onSnapshot,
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
