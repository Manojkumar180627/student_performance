import { useEffect, useState, useMemo } from 'react'
import useResponsive from '../shared/useResponsive'
import { T, card } from '../shared/Theme'
import { getStudentProfile, RISK_META, getStudentPhone, getStudentSkills, getStudentAchievements } from '../shared/Data'

export default function Profile({ user, onUpdateStudent }) {
  const { isMobile, isTablet } = useResponsive()
  const student = useMemo(() => getStudentProfile(user), [user])
  const riskMeta = RISK_META[student.risk] || RISK_META.Medium
  const skills = getStudentSkills(student)
  const achievements = getStudentAchievements(student)
  const [editingLeet, setEditingLeet] = useState(false)
  const [leetVal, setLeetVal] = useState(student.leet)
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [showAllSkills, setShowAllSkills] = useState(false)

  useEffect(() => {
    if (!editingLeet) {
      setLeetVal(student.leet)
    }
  }, [student.leet, editingLeet])

  const handleSaveLeet = async () => {
    if (isSaving) return
    setError('')
    const num = parseInt(leetVal, 10)
    if (isNaN(num)) return setError('Please enter a valid number.')

    try {
      setIsSaving(true)
      if (onUpdateStudent) {
        await onUpdateStudent({ leet: num })
      }
      setEditingLeet(false)
      setIsSaving(false)
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (saveError) {
      setIsSaving(false)
      setError('Unable to update LeetCode score right now.')
    }
  }

  const userInitials = student.name.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase()
  const profileStats = [
    { l: 'CGPA', v: student.gpa.toFixed(1) },
    { l: 'Dept', v: student.dept },
    { l: 'Leet', v: student.leet },
  ]
  const activity = [
    { icon: '💻', text: `Solved ${student.leet} coding problems this semester`, time: 'Updated from student data', color: 'rgba(168,85,247,.15)' },
    { icon: '📝', text: `Internal assessment average is ${student.internal}/100`, time: 'Current semester', color: 'rgba(6,182,212,.15)' },
    { icon: '✅', text: `Attendance maintained at ${student.attend}%`, time: student.attend >= 75 ? 'Eligibility maintained' : 'Attendance needs attention', color: student.attend >= 75 ? 'rgba(16,185,129,.15)' : 'rgba(239,68,68,.15)' },
    { icon: '🎯', text: `AI score currently at ${student.score}`, time: `${student.risk} risk category`, color: 'rgba(245,158,11,.15)' },
  ]

  return (
    <div style={{ padding: isMobile ? '16px' : isTablet ? '20px 22px' : '24px 28px', maxWidth: 1000, margin: '0 auto', animation: 'dashIn .5s ease' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: T.ffD, fontSize: isMobile ? '1.3rem' : '1.75rem', fontWeight: 800, marginBottom: 4 }}>My Profile</h1>
        <p style={{ color: T.text3, fontSize: '0.85rem' }}>Manage your academic profile and personal information.</p>
      </div>

      {saved && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: T.rSm,
            marginBottom: 18,
            background: 'rgba(16,185,129,.12)',
            border: '1px solid rgba(16,185,129,.25)',
            color: '#065f46',
            fontSize: '0.82rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            animation: 'fadeSlideUp .3s ease',
          }}
        >
          Profile updated successfully.
        </div>
      )}

      {error && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: T.rSm,
            marginBottom: 18,
            background: 'rgba(239,68,68,.12)',
            border: '1px solid rgba(239,68,68,.25)',
            color: '#dc2626',
            fontSize: '0.82rem',
            fontWeight: 600,
          }}
        >
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: isMobile || isTablet ? '1fr' : '300px 1fr', gap: isMobile ? 16 : 20 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ ...card(), padding: 24, textAlign: 'center' }}>
            <div
              style={{
                width: 90,
                height: 90,
                borderRadius: '50%',
                margin: '0 auto 16px',
                background: 'linear-gradient(135deg,#4f46e5,#7c3aed)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: T.ffD,
                fontSize: '1.8rem',
                fontWeight: 800,
                border: `3px solid ${T.border2}`,
                boxShadow: '0 0 30px rgba(79,70,229,.25)',
              }}
            >
              {userInitials}
            </div>
            <div style={{ fontFamily: T.ffD, fontSize: '1.1rem', fontWeight: 800, color: T.text }}>{student.name}</div>
            <div style={{ fontSize: '0.78rem', color: T.text3, marginTop: 4 }}>
              {student.reg} · {student.dept}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 12 }}>
              <span style={{ padding: '3px 10px', borderRadius: T.rFull, background: riskMeta.bg, color: riskMeta.color, fontSize: '0.7rem', fontWeight: 700 }}>
                {student.risk} Risk
              </span>
              <span
                style={{
                  padding: '3px 10px',
                  borderRadius: T.rFull,
                  background: 'rgba(168,85,247,.1)',
                  color: T.p300,
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  border: `1px solid ${T.border2}`,
                }}
              >
                Score: {student.score}
              </span>
            </div>
            <div style={{ borderTop: `1px solid ${T.border}`, marginTop: 16, paddingTop: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: T.ffD, fontWeight: 800, color: T.p400, fontSize: '1.1rem' }}>{student.gpa.toFixed(1)}</div>
                  <div style={{ fontSize: '0.65rem', color: T.text3 }}>CGPA</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: T.ffD, fontWeight: 800, color: T.p400, fontSize: '1.1rem' }}>{student.dept}</div>
                  <div style={{ fontSize: '0.65rem', color: T.text3 }}>Dept</div>
                </div>
                <div style={{ textAlign: 'center', position: 'relative' }}>
                  {editingLeet ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                      <input
                        autoFocus
                        type="number"
                        value={leetVal}
                        onChange={e => setLeetVal(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSaveLeet()}
                        disabled={isSaving}
                        style={{ width: 60, textAlign: 'center', border: `1px solid ${T.p500}`, borderRadius: T.rSm, outline: 'none', background: '#fff', fontSize: '0.9rem', fontWeight: 800, color: T.p500, padding: '2px 0', opacity: isSaving ? 0.6 : 1 }}
                      />
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button
                          onClick={handleSaveLeet}
                          disabled={isSaving}
                          style={{ background: isSaving ? T.border : T.p500, color: '#fff', border: 'none', borderRadius: 4, padding: '2px 6px', fontSize: '0.6rem', fontWeight: 700, cursor: isSaving ? 'not-allowed' : 'pointer' }}
                        >
                          {isSaving ? '...' : 'Save'}
                        </button>
                        <button
                          onClick={() => setEditingLeet(false)}
                          disabled={isSaving}
                          style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: 4, padding: '2px 6px', fontSize: '0.6rem', fontWeight: 700, cursor: isSaving ? 'not-allowed' : 'pointer' }}
                        >
                          X
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ cursor: 'pointer' }} onClick={() => setEditingLeet(true)}>
                      <div style={{ fontFamily: T.ffD, fontWeight: 800, color: T.p400, fontSize: '1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                        {student.leet} <span style={{ fontSize: '0.7rem' }}>✏️</span>
                      </div>
                    </div>
                  )}
                  <div style={{ fontSize: '0.65rem', color: T.text3 }}>Leet</div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ ...card(), padding: 20 }}>
            <div style={{ fontFamily: T.ffD, fontWeight: 700, fontSize: '0.9rem', marginBottom: 14, color: T.text }}>Professional Skills</div>
            {(showAllSkills ? skills : skills.slice(0, 4)).map(skill => (
              <div key={skill.name} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 500, color: T.text2 }}>{skill.name}</span>
                  <span style={{ fontSize: '0.82rem', color: T.text, fontWeight: 600 }}>{skill.pct}%</span>
                </div>
                <div style={{ height: 6, background: 'rgba(139,92,246,.06)', borderRadius: T.rFull, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${skill.pct}%`, background: T.p500, borderRadius: T.rFull, transition: 'width .5s ease' }} />
                </div>
              </div>
            ))}
            {skills.length > 4 && (
              <button
                onClick={() => setShowAllSkills(!showAllSkills)}
                style={{
                  width: '100%',
                  marginTop: 8,
                  padding: '6px',
                  borderRadius: 8,
                  border: `1px solid ${T.border}`,
                  background: 'none',
                  color: T.p400,
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all .2s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(139,92,246,.04)'
                  e.currentTarget.style.borderColor = T.p400
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'none'
                  e.currentTarget.style.borderColor = T.border
                }}
              >
                {showAllSkills ? 'Show Less' : `Show More (${skills.length - 4})`}
              </button>
            )}
          </div>

          <div style={{ ...card(), padding: 20 }}>
            <div style={{ fontFamily: T.ffD, fontWeight: 700, fontSize: '0.9rem', marginBottom: 12, color: T.text }}>Badges</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 7 }}>
              {achievements.map(achievement => (
                <div
                  key={achievement.label}
                  title={achievement.label}
                  style={{
                    aspectRatio: '1',
                    borderRadius: 12,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 3,
                    background: achievement.earned ? 'rgba(139,92,246,.08)' : 'rgba(0,0,0,.02)',
                    border: `1px solid ${achievement.earned ? T.p600 : T.border}`,
                    padding: 6,
                    transition: 'transform .2s',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'scale(1.07)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'scale(1)'
                  }}
                >
                  <span style={{ fontSize: '1.2rem', filter: achievement.earned ? 'none' : 'grayscale(1) opacity(.35)' }}>{achievement.icon}</span>
                  <span style={{ fontSize: '0.55rem', textAlign: 'center', color: achievement.earned ? T.p300 : T.text3, lineHeight: 1.2 }}>{achievement.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ ...card(), padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <div style={{ fontFamily: T.ffD, fontWeight: 700, fontSize: '0.95rem', color: T.text }}>Personal Information</div>
              <div style={{ fontSize: '0.74rem', color: T.text3, fontWeight: 600 }}>Read Only Mode</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 14 }}>
              {[
                { label: 'Full Name', value: student.name },
                { label: 'Register Number', value: student.reg },
                { label: 'Email Address', value: student.email },
                { label: 'Department', value: student.dept },
                { label: 'Batch', value: student.batch || 'N/A' },
                { label: 'Phone Number', value: getStudentPhone(student.reg, student.phone) },
              ].map(field => (
                <div key={field.label}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', color: T.text, marginBottom: 5 }}>
                    {field.label}
                  </div>
                  <div style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: T.rSm,
                    border: `1px solid ${T.border}`,
                    background: 'rgba(255,255,255,.5)',
                    color: T.text3,
                    fontFamily: T.ffB,
                    fontSize: '0.875rem',
                  }}>
                    {field.value}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 14 }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', color: T.text, marginBottom: 5 }}>
                Bio
              </div>
              <div style={{
                width: '100%',
                padding: '12px',
                borderRadius: T.rSm,
                border: `1px solid ${T.border}`,
                background: 'rgba(255,255,255,.5)',
                color: T.text,
                fontFamily: T.ffB,
                fontSize: '0.875rem',
                lineHeight: 1.5,
              }}>
                {student.bio || `BITSATHY ${student.dept} student focused on academic consistency, coding discipline, and placement readiness.`}
              </div>
            </div>
          </div>

          <div style={{ ...card(), padding: 24 }}>
            <div style={{ fontFamily: T.ffD, fontWeight: 700, fontSize: '0.95rem', marginBottom: 16, color: T.text }}>Recent Activity</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {activity.map((item, index) => (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    gap: 11,
                    alignItems: 'flex-start',
                    padding: '10px 13px',
                    borderRadius: 12,
                    background: 'rgba(255,255,255,.5)',
                    border: `1px solid ${T.border}`,
                    transition: 'all .2s',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = T.border2
                    e.currentTarget.style.background = 'rgba(139,92,246,.05)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = T.border
                    e.currentTarget.style.background = 'rgba(255,255,255,.5)'
                  }}
                >
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: item.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0 }}>
                    {item.icon}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.8rem', color: T.text2 }}>{item.text}</div>
                    <div style={{ fontSize: '0.68rem', color: T.text3, marginTop: 3 }}>{item.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
