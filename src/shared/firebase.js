import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getAnalytics, isSupported } from 'firebase/analytics'

const firebaseConfig = {
 apiKey: "AIzaSyCOclIHg3REE6pIBjEOCnBlVVmF-4Uj3p8",
  authDomain: "student-performance-be337.firebaseapp.com",
  projectId: "student-performance-be337",
  storageBucket: "student-performance-be337.firebasestorage.app",
  messagingSenderId: "602593899971",
  appId: "1:602593899971:web:1af23a00bf0f041e763976",
  measurementId: "G-DBN53FW8S3"
}

export const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
export const googleProvider = new GoogleAuthProvider()

googleProvider.setCustomParameters({ prompt: 'select_account' })

if (typeof window !== 'undefined') {
  isSupported()
    .then(supported => {
      if (supported) getAnalytics(app)
    })
    .catch(() => {})
}
