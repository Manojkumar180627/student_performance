import { useState } from 'react'
import { T, card } from '../shared/Theme'
import { addFeedback } from '../shared/store'
import { getFirestoreIssueMessage } from '../shared/auth'

export default function StudentFeedback({ user }) {
  const [rating, setRating] = useState(5)
  const [feedbackText, setFeedbackText] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async () => {
    if (!feedbackText.trim()) return
    setLoading(true)
    try {
      await addFeedback({
        studentName: user.name,
        studentReg: user.reg,
        studentDept: user.dept,
        text: feedbackText,
        rating,
        uid: user.uid,
      })
      setSubmitted(true)
      setFeedbackText('')
    } catch (error) {
      console.error('Failed to submit feedback:', error)
      const msg = getFirestoreIssueMessage(error)
      alert(`Feedback Error: ${msg}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: '24px', maxWidth: 800, margin: '0 auto', animation: 'dashIn .5s ease' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: T.ffD, fontSize: '1.85rem', fontWeight: 850, color: T.text, marginBottom: 8 }}>Student Feedback</h1>
        <p style={{ color: T.text3, fontSize: '0.9rem', fontWeight: 500 }}>Share your thoughts, suggestions, or concerns directly with the administration.</p>
      </div>

      <div style={{ ...card(), padding: '32px' }}>
        {submitted ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <div style={{ fontSize: '4rem', marginBottom: 20 }}>📬</div>
            <h2 style={{ fontFamily: T.ffD, fontSize: '1.5rem', fontWeight: 800, color: T.text, marginBottom: 12 }}>Feedback Shared!</h2>
            <p style={{ color: T.text3, fontSize: '0.95rem', marginBottom: 24, maxWidth: 400, margin: '0 auto 24px' }}>
              Thank you for your valuable input. The administration will be notified of your feedback.
            </p>
            <button
              onClick={() => setSubmitted(false)}
              style={{
                padding: '12px 24px',
                borderRadius: 12,
                border: 'none',
                background: 'linear-gradient(135deg,#8b5cf6,#6366f1)',
                color: '#fff',
                fontSize: '0.9rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Send Another Feedback
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: T.text2, letterSpacing: '.05em', marginBottom: 12 }}>
                How would you rate your experience?
              </label>
              <div style={{ display: 'flex', gap: 12 }}>
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    style={{
                      background: 'none',
                      border: 'none',
                      fontSize: '2.2rem',
                      cursor: 'pointer',
                      transition: 'transform 0.2s',
                      filter: star <= rating ? 'none' : 'grayscale(100%) opacity(0.3)',
                    }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.2)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                  >
                    {star <= rating ? '⭐' : '☆'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: T.text2, letterSpacing: '.05em', marginBottom: 12 }}>
                Detailed Feedback
              </label>
              <textarea
                value={feedbackText}
                onChange={e => setFeedbackText(e.target.value)}
                placeholder="Tell us what's on your mind... (e.g., campus facilities, course content, placement support)"
                style={{
                  width: '100%',
                  minHeight: 180,
                  padding: '16px',
                  borderRadius: 16,
                  border: `1px solid ${T.border}`,
                  background: '#f8fafc',
                  color: T.text,
                  fontSize: '0.95rem',
                  fontFamily: T.ffB,
                  outline: 'none',
                  resize: 'vertical',
                  transition: 'border-color 0.2s',
                }}
                onFocus={e => e.target.style.borderColor = T.p500}
                onBlur={e => e.target.style.borderColor = T.border}
              />
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading || !feedbackText.trim()}
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: 16,
                border: 'none',
                background: loading || !feedbackText.trim() ? T.border2 : 'linear-gradient(135deg,#8b5cf6,#6366f1)',
                color: '#fff',
                fontSize: '1rem',
                fontWeight: 800,
                cursor: loading || !feedbackText.trim() ? 'not-allowed' : 'pointer',
                transition: 'all 0.3s',
                boxShadow: loading || !feedbackText.trim() ? 'none' : '0 10px 15px -3px rgba(139,92,246,0.3)',
              }}
              onMouseEnter={e => { if(!loading && feedbackText.trim()) e.currentTarget.style.transform = 'translateY(-2px)' }}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              {loading ? 'Sharing Feedback...' : 'Submit Feedback'}
            </button>
          </div>
        )}
      </div>

      <div style={{ marginTop: 40, padding: 24, borderRadius: 24, border: `1px dashed ${T.p500}`, background: 'rgba(139,92,246,0.02)' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 800, color: T.text, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>💡</span> Why your feedback matters?
        </h3>
        <p style={{ fontSize: '0.85rem', color: T.text2, lineHeight: 1.6 }}>
          We use your feedback to improve campus services, update academic curriculum, and enhance the overall student experience at BITSATHY. All submissions are reviewed by the administration.
        </p>
      </div>
    </div>
  )
}
