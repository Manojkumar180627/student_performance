import { useEffect, useRef, useState } from 'react'
import { T, injectKF } from './shared/Theme'
import {
  getFirestoreIssueMessage,
  parseBitsathyIdentity,
  signInWithEmailFlow,
  signInWithGoogleFlow,
  signUpWithEmailFlow,
  validateBitsathyEmail,
} from './shared/auth'

function SceneBG() {
  const ref = useRef(null)

  useEffect(() => {
    const container = ref.current
    if (!container) return

    for (let index = 0; index < 20; index += 1) {
      const particle = document.createElement('div')
      const x = Math.random() * 100
      const duration = 9 + Math.random() * 13
      const drift = (Math.random() - 0.5) * 110
      const size = 1.5 + Math.random() * 2.5

      Object.assign(particle.style, {
        position: 'absolute',
        left: `${x}%`,
        bottom: '0',
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '50%',
        background: T.p400,
        opacity: String(0.25 + Math.random() * 0.5),
        animation: `particleRise ${duration}s linear ${-Math.random() * duration}s infinite`,
        '--drift': `${drift}px`,
        pointerEvents: 'none',
      })

      container.appendChild(particle)
    }
  }, [])

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        background: `radial-gradient(ellipse 130% 80% at 50% -5%,rgba(139,92,246,.08) 0%,transparent 60%),
                  radial-gradient(ellipse 60% 50% at 90% 65%,rgba(99,102,241,.05) 0%,transparent 55%),
                  radial-gradient(ellipse 55% 45% at 10% 80%,rgba(139,92,246,.06) 0%,transparent 55%),
                  linear-gradient(135deg,#f8f7ff,#ffffff,#eef2ff)`,
      }}
    >
      <div style={{ position: 'absolute', width: 540, height: 540, top: -130, left: -130, borderRadius: '50%', filter: 'blur(120px)', opacity: 0.3, background: 'radial-gradient(circle,rgba(139,92,246,.2),transparent 70%)', animation: 'orbFloat1 18s linear infinite' }} />
      <div style={{ position: 'absolute', width: 420, height: 420, top: '28%', right: -90, borderRadius: '50%', filter: 'blur(100px)', opacity: 0.25, background: 'radial-gradient(circle,rgba(99,102,241,.12),transparent 70%)', animation: 'orbFloat2 23s linear infinite' }} />
      <div style={{ position: 'absolute', width: 370, height: 370, bottom: -70, left: '32%', borderRadius: '50%', filter: 'blur(100px)', opacity: 0.25, background: 'radial-gradient(circle,rgba(139,92,246,.15),transparent 70%)', animation: 'orbFloat3 16s linear infinite' }} />
      <div ref={ref} style={{ position: 'absolute', inset: 0 }} />
    </div>
  )
}

function WelcomeScreen({ name }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'linear-gradient(135deg,#f8f7ff,#ffffff,#eef2ff)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 78, height: 78, borderRadius: '50%', margin: '0 auto 18px', background: 'linear-gradient(135deg,#7e22ce,#a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>
          ✓
        </div>
        <div style={{ fontFamily: T.ffD, fontSize: '1.75rem', fontWeight: 800, color: T.text }}>Welcome, {name}!</div>
        <div style={{ color: T.text3, fontSize: '0.88rem', marginTop: 6 }}>Loading your workspace...</div>
      </div>
    </div>
  )
}

function Field({ label, type = 'text', value, onChange, placeholder }) {
  const [focused, setFocused] = useState(false)

  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', color: T.text3, marginBottom: 6 }}>{label}</div>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width: '100%',
          padding: '11px 13px',
          borderRadius: T.rSm,
          border: `1px solid ${focused ? T.p500 : T.border}`,
          background: focused ? 'rgba(139,92,246,.04)' : 'rgba(255,255,255,.6)',
          color: T.text,
          fontFamily: T.ffB,
          fontSize: '0.88rem',
          outline: 'none',
          boxShadow: focused ? '0 0 0 3px rgba(139,92,246,.1)' : 'none',
        }}
      />
    </div>
  )
}

const mapError = error => {
  const code = String(error?.code || '')
  const message = String(error?.message || '')
  if (code === 'permission-denied' || message.includes('Missing or insufficient permissions')) {
    return getFirestoreIssueMessage(error)
  }
  if (code === 'auth/invalid-credential') return 'Invalid email or password.'
  if (code === 'auth/wrong-password') return 'Invalid email or password.'
  if (code === 'auth/user-not-found') return 'No account found for this email.'
  if (code === 'auth/invalid-login-credentials') return 'Invalid email or password.'
  if (code === 'auth/email-already-in-use') return 'This email is already registered.'
  if (code === 'auth/popup-closed-by-user') return 'Google sign-in was closed before completion.'
  if (code === 'auth/account-exists-with-different-credential') return 'This email already exists with a different sign-in method.'
  if (code === 'auth/weak-password') return 'Password should be at least 6 characters.'
  if (message.includes("Database '(default)' not found")) return getFirestoreIssueMessage(error)
  if (code === 'permission-denied') return getFirestoreIssueMessage(error)
  if (message.includes('bitsathy.ac.in')) return message
  if (import.meta.env.DEV) return `Authentication failed: ${code || message || 'unknown error'}`
  return 'Unable to complete authentication. Please try again.'
}

export default function Login({ onLogin }) {
  useEffect(() => {
    injectKF()
  }, [])

  const [tab, setTab] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showWelcome, setShowWelcome] = useState(false)
  const [welcomeName, setWelcomeName] = useState('')

  const identityPreview = (() => {
    if (!validateBitsathyEmail(email)) return null
    try {
      return parseBitsathyIdentity(email)
    } catch {
      return null
    }
  })()

  const finishLogin = user => {
    setWelcomeName(user.name.split(' ')[0] || 'User')
    setShowWelcome(true)
    setTimeout(() => {
      setShowWelcome(false)
      onLogin(user)
    }, 1200)
  }

    const handleSignIn = async () => {
    setError('')
    
    // Demo Hint: You can use any @bitsathy.ac.in email to sign up and create a Firestore record.

    if (!validateBitsathyEmail(email)) {
      return setError('Only @bitsathy.ac.in email addresses are allowed.')
    }
    if (!password) {
      return setError('Password is required.')
    }

    setLoading(true)
    try {
      const user = await signInWithEmailFlow(email, password)
      finishLogin(user)
    } catch (authError) {
      setError(mapError(authError))
    } finally {
      setLoading(false)
    }
  }

  const handleSignUp = async () => {
    setError('')
    if (!validateBitsathyEmail(email)) {
      return setError('Only @bitsathy.ac.in email addresses are allowed.')
    }
    if (password.length < 6) {
      return setError('Password should be at least 6 characters.')
    }
    if (password !== confirmPassword) {
      return setError('Passwords do not match.')
    }

    setLoading(true)
    try {
      const user = await signUpWithEmailFlow(email, password)
      finishLogin(user)
    } catch (authError) {
      setError(mapError(authError))
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    setError('')
    setLoading(true)
    try {
      const user = await signInWithGoogleFlow()
      finishLogin(user)
    } catch (authError) {
      setError(mapError(authError))
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {showWelcome && <WelcomeScreen name={welcomeName} />}
      <SceneBG />

      <div style={{ position: 'relative', zIndex: 10, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px 16px' }}>
        <div style={{ width: '100%', maxWidth: 460, animation: 'authIn .75s cubic-bezier(.34,1.56,.64,1) both' }}>
          <div style={{ textAlign: 'center', marginBottom: 30 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 66, height: 66, borderRadius: 20, background: 'linear-gradient(135deg,#6b21a8,#a855f7)', fontSize: '1.8rem', marginBottom: 14 }}>🎓</div>
            <div style={{ fontFamily: T.ffD, fontWeight: 800, fontSize: '1.6rem', color: T.text }}>EduPredict AI</div>
            <div style={{ color: T.text2, fontSize: '0.82rem', marginTop: 4, letterSpacing: '.04em' }}>BITSATHY Student and Admin Access</div>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(20px)', border: `1px solid ${T.border2}`, borderRadius: T.rLg, boxShadow: '0 8px 40px rgba(139,92,246,0.1)', overflow: 'hidden', position: 'relative' }}>
            <div style={{ display: 'flex', padding: '18px 22px 0', gap: 4, borderBottom: `1px solid ${T.border}` }}>
              {['signin', 'signup'].map(item => (
                <button
                  key={item}
                  onClick={() => {
                    setTab(item)
                    setError('')
                  }}
                  style={{
                    flex: 1,
                    padding: '9px 0',
                    border: 'none',
                    background: 'none',
                    fontFamily: T.ffB,
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    color: tab === item ? T.p600 : T.text2,
                    borderBottom: tab === item ? `2px solid ${T.p500}` : '2px solid transparent',
                    marginBottom: -1,
                  }}
                >
                  {item === 'signin' ? 'Sign In' : 'Create Account'}
                </button>
              ))}
            </div>

            <div style={{ padding: '26px 26px 28px' }}>
              {error && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 13px', borderRadius: 10, marginBottom: 14, fontSize: '0.8rem', background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.2)', color: '#dc2626' }}>
                  {error}
                </div>
              )}

              <div style={{ fontFamily: T.ffD, fontSize: '1.2rem', fontWeight: 800, marginBottom: 4, color: T.text }}>
                {tab === 'signin' ? 'Welcome back' : 'Create your BITSATHY account'}
              </div>
              <div style={{ color: T.text, fontSize: '0.8rem', marginBottom: 20, lineHeight: 1.5, opacity: 0.8 }}>
                Use your `@bitsathy.ac.in` email. Admin emails should look like `name@bitsathy.ac.in`.
                Student emails should look like `name.al23@bitsathy.ac.in`.
              </div>

              <div
                style={{
                  marginBottom: 16,
                  padding: '12px 13px',
                  borderRadius: 12,
                  background: 'rgba(6,182,212,.08)',
                  border: '1px solid rgba(6,182,212,.18)',
                  color: T.text,
                  fontSize: '0.77rem',
                  lineHeight: 1.55,
                }}
              >
                <div style={{ fontWeight: 800, color: T.p600, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span>🚀</span> Firestore Setup Required
                </div>
                <div style={{ opacity: 0.8, fontWeight: 500 }}>
                  1. Visit Firebase Console and **Create Firestore Database**.<br/>
                  2. Set rules to allow users to read/write their own profiles.<br/>
                  3. Sign up with a new `@bitsathy.ac.in` email to auto-create the collections.
                </div>
              </div>

              <Field label="College Email" value={email} onChange={e => setEmail(e.target.value)} placeholder="naveen.al23@bitsathy.ac.in" />
              <Field label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" />
              {tab === 'signup' && (
                <Field label="Confirm Password" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Repeat password" />
              )}

              {identityPreview && (
                <div style={{ marginBottom: 16, padding: '10px 12px', borderRadius: 10, background: 'rgba(168,85,247,.08)', border: `1px solid ${T.border}` }}>
                  <div style={{ fontSize: '0.74rem', color: T.text2 }}>Detected account</div>
                  <div style={{ fontSize: '0.84rem', fontWeight: 700, color: T.text }}>{identityPreview.role === 'admin' ? 'Admin' : `${identityPreview.dept} student`}</div>
                  {identityPreview.role === 'student' && <div style={{ fontSize: '0.74rem', color: T.text2 }}>Joined {identityPreview.joinedYear} · Batch {identityPreview.batch}</div>}
                </div>
              )}

              <button
                onClick={tab === 'signin' ? handleSignIn : handleSignUp}
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: T.rSm,
                  border: 'none',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontFamily: T.ffB,
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  background: 'linear-gradient(135deg,#7e22ce,#a855f7,#c084fc)',
                  color: 'white',
                  opacity: loading ? 0.75 : 1,
                  marginBottom: 12,
                }}
              >
                {loading ? 'Please wait...' : tab === 'signin' ? 'Sign In' : 'Create Account'}
              </button>

              <button
                onClick={handleGoogle}
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '11px',
                  borderRadius: T.rSm,
                  border: `1px solid ${T.border}`,
                  background: 'rgba(255,255,255,.6)',
                  color: T.text,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontFamily: T.ffB,
                  fontWeight: 700,
                }}
              >
                Continue with Google
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
