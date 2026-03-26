import { useState, useMemo } from 'react'
import { T, card } from '../shared/Theme'
import useResponsive from '../shared/useResponsive'
import { generateHeatmap, getStudentProfile, RISK_META, buildTrendData, getStudentSkills, getStudentAchievements, buildPlanner } from '../shared/Data'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { addFeedback } from '../shared/store'

// ─── Stat card ─────────────────────────────────────────────────────────────
function StatCard({ icon, value, label, delta, deltaUp, color }) {
  const [hov, setHov] = useState(false)
  return (
    <div
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        ...card(), padding: 20, position: 'relative', overflow: 'hidden',
        transform: hov ? 'translateY(-3px) scale(1.01)' : 'none',
        borderColor: hov ? T.border2 : T.border,
        boxShadow: hov ? '0 12px 32px rgba(139,92,246,.12)' : T.shadow,
        transition: 'all .25s',
      }}
    >
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg,${color || T.p700},${T.p500})`, opacity: hov ? 1 : 0, transition: 'opacity .25s' }} />
      <div style={{ width: 40, height: 40, borderRadius: 11, background: `${color || T.p500}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.15rem', marginBottom: 12 }}>{icon}</div>
      <div style={{ fontFamily: T.ffD, fontSize: '1.85rem', fontWeight: 800, lineHeight: 1, color: T.text }}>{value}</div>
      <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', color: T.text3, marginTop: 4 }}>{label}</div>
      {delta && (
        <div style={{ fontSize: '0.74rem', marginTop: 8, color: deltaUp === true ? T.success : deltaUp === false ? T.danger : T.text3 }}>
          {deltaUp === true ? '↑ ' : deltaUp === false ? '↓ ' : ''}{delta}
        </div>
      )}
    </div>
  )
}

// ─── Circular progress ─────────────────────────────────────────────────────
function CircProgress({ value, size = 110, stroke = 9, color = T.p500, label }) {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (value / 100) * circ
  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(139,92,246,.08)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1.2s ease' }} />
      </svg>
      <div style={{ position: 'absolute', textAlign: 'center' }}>
        <div style={{ fontFamily: T.ffD, fontWeight: 800, fontSize: '1.2rem', color, lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: '0.58rem', color: T.text3, marginTop: 2 }}>{label}</div>
      </div>
    </div>
  )
}


function PSSkills({ skills }) {
  const [expanded, setExpanded] = useState(false)
  const displaySkills = expanded ? skills : skills.slice(0, 4)

  const getColor = (pct) => {
    if (pct < 50) return '#ef4444' // Red
    if (pct <= 75) return '#f59e0b' // Yellow/Orange
    return '#10b981' // Green
  }

  return (
    <div style={{ ...card(), padding: 24, borderRadius: 24, boxShadow: T.shadow }}>
      <div style={{ fontFamily: T.ffD, fontWeight: 700, fontSize: '0.95rem', marginBottom: 20, color: T.text }}>💻 PS Skills</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {displaySkills.map(s => (
          <div key={s.name} style={{ transition: 'all .2s' }} className="ps-skill-row">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: T.text2 }}>{s.name}</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 800, color: getColor(s.pct) }}>{s.pct}%</span>
            </div>
            <div style={{ height: 8, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${s.pct}%`,
                background: getColor(s.pct),
                borderRadius: 99,
                transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)',
                animation: 'psLoad 1.2s ease-out'
              }} />
            </div>
          </div>
        ))}
      </div>
      {skills.length > 4 && (
        <button
          onClick={() => setExpanded(!expanded)}
          style={{
            marginTop: 20, width: '100%', padding: '8px', borderRadius: 12, border: `1px solid ${T.border}`,
            background: 'white', color: T.p500, fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer',
            transition: 'all .2s'
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
          onMouseLeave={e => e.currentTarget.style.background = 'white'}
        >
          {expanded ? 'Show Less' : 'Show More'}
        </button>
      )}
      <style>{`
        .ps-skill-row:hover { transform: translateX(6px); cursor: default; }
        @keyframes psLoad { from { width: 0; } }
      `}</style>
    </div>
  )
}

// ─── Custom tooltip for chart ──────────────────────────────────────────────
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ ...card(), padding: '10px 14px', border: `1px solid ${T.border2}`, background: 'rgba(255,255,255,0.95)' }}>
      <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: 5, color: T.text }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ fontSize: '0.74rem', color: p.color, marginBottom: 2 }}>
          {p.name}: <strong>{p.value}</strong>
        </div>
      ))}
    </div>
  )
}

// ─── Dashboard ─────────────────────────────────────────────────────────────
export default function StudentDashboard({ user }) {
  const { isMobile, isTablet } = useResponsive()
  const student = getStudentProfile(user)
  const skills = getStudentSkills(student)
  const achievements = getStudentAchievements(student)
  const planner = useMemo(() => buildPlanner(student), [student])
  const trendData = useMemo(() => buildTrendData(student), [student])
  const riskMeta = RISK_META[student.risk] || RISK_META.Medium

  const [feedbackText, setFeedbackText] = useState('')
  const [rating, setRating] = useState(5)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleFeedback = async () => {
    if (!feedbackText.trim()) return
    setSubmitting(true)
    try {
      await addFeedback({
        studentName: student.name,
        studentReg: student.reg,
        studentDept: student.dept,
        text: feedbackText,
        rating,
        uid: user.uid,
      })
      setSubmitted(true)
      setFeedbackText('')
      setTimeout(() => setSubmitted(false), 3000)
    } catch (error) {
      console.error('Feedback failed:', error)
    } finally {
      setSubmitting(false)
    }
  }

  // Mocked Academic Data
  const academic = {
    cgpa: 8.42,
    arrears: 0,
    deptRank: '08 / 124',
    overallRank: '42 / 1200',
    activityPoints: 1240,
    rewardPoints: 850,
    performance: 'High',
    consistency: 'Excellent',
    internalAvg: 88,
    strengths: ['Java', 'Data Structures', 'Logical Reasoning'],
    weaknesses: ['Aptitude Speed'],
    attendanceStatus: 'On Track (92%)'
  }

  const statCards = [
    { icon: '🎯', value: student.score, label: 'AI Score', color: T.p500 },
    { icon: '✅', value: `${student.attend}%`, label: 'Attendance', color: T.success },
    { icon: '📊', value: academic.cgpa, label: 'Current CGPA', color: T.accent },
    { icon: '⚠️', value: academic.arrears, label: 'Arrear Count', color: T.danger },
  ]

  const analyticCard = (title, icon, items) => (
    <div style={{ ...card(), padding: 20, flex: 1, minWidth: isMobile ? '100%' : 200 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        <span style={{ fontSize: '1.2rem' }}>{icon}</span>
        <span style={{ fontWeight: 800, fontSize: '0.9rem', color: T.text }}>{title}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {items.map(it => (
          <div key={it.label}>
            <div style={{ fontSize: '1.2rem', fontWeight: 850, color: T.text, fontFamily: T.ffD }}>{it.value}</div>
            <div style={{ fontSize: '0.65rem', fontWeight: 700, color: T.text3, textTransform: 'uppercase', marginTop: 2 }}>{it.label}</div>
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div style={{ padding: isMobile ? '16px' : isTablet ? '20px 24px' : '24px 28px', maxWidth: 1400, margin: '0 auto', animation: 'dashIn .5s ease' }}>

      {/* Page header */}
      <div style={{ marginBottom: 22, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: T.ffD, fontSize: isMobile ? '1.3rem' : '1.75rem', fontWeight: 800, marginBottom: 3, color: T.text }}>
            My Dashboard
          </h1>
          <p style={{ color: T.text2, fontSize: '0.85rem', fontWeight: 500 }}>
            Welcome back, <span style={{ color: T.p500 }}>{student.name}</span> · Reg: <span style={{ color: T.p500 }}>{student.reg}</span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ padding: '4px 12px', borderRadius: T.rFull, background: '#f0f9ff', color: '#0369a1', fontSize: '0.72rem', fontWeight: 700, border: '1px solid #bae6fd', display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: '0.8rem' }}>👤</span> Mentor: Naveen
          </span>
          <span style={{ padding: '4px 12px', borderRadius: T.rFull, background: riskMeta.bg, color: riskMeta.color, fontSize: '0.72rem', fontWeight: 700, animation: 'pulseGlow 2.5s ease infinite' }}>{student.risk} Risk</span>
          <span style={{ padding: '4px 12px', borderRadius: T.rFull, background: 'rgba(139,92,246,.08)', color: T.p500, fontSize: '0.72rem', fontWeight: 700, border: `1px solid ${T.border2}` }}>Score: {student.score}</span>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2,1fr)' : 'repeat(4,1fr)', gap: isMobile ? 10 : 16, marginBottom: 22 }}>
        {statCards.map(cardData => <StatCard key={cardData.label} {...cardData} />)}
      </div>

      {/* Advanced Analytics Grid */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 22 }}>
        {analyticCard('Ranking System', '🏆', [
          { label: 'Dept Rank', value: academic.deptRank },
          { label: 'Overall Rank', value: academic.overallRank }
        ])}
        {analyticCard('Point System', '⚡', [
          { label: 'Activity Points', value: academic.activityPoints },
          { label: 'Reward Points', value: academic.rewardPoints }
        ])}
        {analyticCard('Performance Summary', '📈', [
          { label: 'Level', value: academic.performance },
          { label: 'Consistency', value: academic.consistency }
        ])}
      </div>

      {/* Main two-col */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile || isTablet ? '1fr' : '280px 1fr', gap: isMobile ? 14 : 20, marginBottom: 20 }}>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

          {/* Insights Panel */}
          <div style={{ ...card(), padding: 20 }}>
            <div style={{ fontFamily: T.ffD, fontWeight: 700, fontSize: '0.95rem', marginBottom: 16, color: T.text }}>💡 Academic Insights</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: T.text3, textTransform: 'uppercase', marginBottom: 6 }}>Strengths</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {academic.strengths.map(s => <span key={s} style={{ padding: '3px 8px', borderRadius: 6, background: '#f0fdf4', color: '#166534', fontSize: '0.72rem', fontWeight: 600, border: '1px solid #bbf7d0' }}>{s}</span>)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: T.text3, textTransform: 'uppercase', marginBottom: 6 }}>Weakness</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {academic.weaknesses.map(w => <span key={w} style={{ padding: '3px 8px', borderRadius: 6, background: '#fef2f2', color: '#991b1b', fontSize: '0.72rem', fontWeight: 600, border: '1px solid #fecaca' }}>{w}</span>)}
                </div>
              </div>
              <div style={{ paddingTop: 10, borderTop: `1px solid ${T.border}` }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 600, color: T.text2 }}>Attendance: <span style={{ color: T.success }}>{academic.attendanceStatus}</span></div>
              </div>
            </div>
          </div>

          {/* Problem Solving Skills */}
          <PSSkills skills={skills} />

          {/* Achievements */}
          <div style={{ ...card(), padding: 20 }}>
            <div style={{ fontFamily: T.ffD, fontWeight: 700, fontSize: '0.95rem', marginBottom: 14, color: T.text }}>🏆 Achievements</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 7 }}>
              {achievements.map(a => (
                <div key={a.label} title={a.label} style={{
                  aspectRatio: '1', borderRadius: 12, display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', gap: 3,
                  background: a.earned ? 'rgba(139,92,246,.08)' : 'rgba(0,0,0,.02)',
                  border: `1px solid ${a.earned ? T.p600 : T.border}`,
                  padding: 6, transition: 'transform .2s', cursor: 'default',
                }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.07)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                >
                  <span style={{ fontSize: '1.25rem', filter: a.earned ? 'none' : 'grayscale(1) opacity(.4)' }}>{a.icon}</span>
                  <span style={{ fontSize: '0.57rem', textAlign: 'center', color: a.earned ? T.p600 : T.text3, lineHeight: 1.2 }}>{a.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right main */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

          {/* Performance Trend */}
          <div style={{ ...card(), padding: 20 }}>
            <div style={{ fontFamily: T.ffD, fontWeight: 700, fontSize: '0.95rem', marginBottom: 16, color: T.text }}>📈 Performance Trend</div>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={trendData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={T.p500} stopOpacity={0.25} />
                    <stop offset="95%" stopColor={T.p500} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(139,92,246,.08)" />
                <XAxis dataKey="month" tick={{ fill: T.text3, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: T.text3, fontSize: 11 }} axisLine={false} tickLine={false} domain={[50, 100]} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="score" stroke={T.p500} strokeWidth={2.5} fill="url(#g1)" name="AI Score" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Placement readiness */}
          <div style={{ ...card(), padding: 20 }}>
            <div style={{ fontFamily: T.ffD, fontWeight: 700, fontSize: '0.95rem', marginBottom: 16, color: T.text }}>🎯 Placement Readiness</div>
            <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: 16 }}>
              {[
                { l: 'Overall', v: readinessRow(student).overall, c: T.p500 },
                { l: 'Technical', v: readinessRow(student).tech, c: T.accent },
                { l: 'Academic', v: readinessRow(student).acad, c: T.success }
              ].map(r => (
                <div key={r.l} style={{ textAlign: 'center' }}>
                  <CircProgress value={r.v} color={r.c} label={r.l} />
                  <div style={{ fontSize: '0.72rem', color: T.text3, marginTop: 6 }}>{r.l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Study Planner */}
          <div style={{ ...card(), padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ fontFamily: T.ffD, fontWeight: 700, fontSize: '0.95rem', color: T.text }}>📅 Study Planner — This Week</div>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: isMobile ? 'repeat(auto-fit, minmax(100px, 1fr))' : 'repeat(7,1fr)',
              gap: 8, overflowX: isMobile ? 'auto' : 'hidden', paddingBottom: isMobile ? 8 : 0,
            }} className={isMobile ? 'ep-scroll-hide' : ''}>
              {planner.map(d => (
                <div key={d.day} style={{
                  borderRadius: 12, padding: '10px 7px', textAlign: 'center',
                  background: d.state === 'today' ? 'linear-gradient(135deg,rgba(139,92,246,.08),rgba(99,102,241,.05))' : d.state === 'done' ? 'rgba(139,92,246,.05)' : 'rgba(0,0,0,.015)',
                  border: `1px solid ${d.state === 'today' ? T.p500 : d.state === 'done' ? T.p700 : T.border}`,
                }}>
                  <div style={{ fontSize: '0.6rem', fontWeight: 800, textTransform: 'uppercase', color: T.text3, marginBottom: 5 }}>{d.day}</div>
                  <div style={{ fontFamily: T.ffD, fontWeight: 800, fontSize: '1rem', marginBottom: 5, color: T.text }}>{d.date}</div>
                  {d.topics.map(t => (
                    <div key={t} style={{ fontSize: '0.58rem', padding: '2px 4px', borderRadius: 4, background: 'rgba(139,92,246,.1)', color: T.p600, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t}</div>
                  ))}
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

function readinessRow(s) {
  return {
    overall: Math.round((s.score + s.attend + s.internal + s.assign) / 4),
    tech: Math.min(100, Math.round((s.leet * 0.7) + (s.internal * 0.3))),
    acad: Math.round((s.attend + s.internal + s.gpa * 10) / 3)
  }
}
