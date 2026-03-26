import { useState, useMemo } from 'react'
import { T, card } from '../shared/Theme'
import useResponsive from '../shared/useResponsive'
import {
  RISK_META,
  buildDepartmentData,
  buildMetricDistribution,
  getAverageAttendance,
  getAverageInternalScore,
  getActiveStudentsPct,
  getPlacementReadyCount,
  getRiskCounts,
  getStudentSkills,
  initials,
  enrichStudentData,
} from '../shared/Data'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, PieChart, Pie, Cell, Legend,
  LineChart, Line, AreaChart, Area
} from 'recharts'

// ─── Constants & Meta ──────────────────────────────────────────────────────
const DEPT_META = {
  CSE:  { color: '#10b981', bg: 'rgba(16,185,129,0.1)', icon: '💻' },
  IT:   { color: '#06b6d4', bg: 'rgba(6,182,212,0.1)',  icon: '🌐' },
  ECE:  { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: '📡' },
  EEE:  { color: '#eab308', bg: 'rgba(234,179,8,0.1)',  icon: '⚡' },
  MECH: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)',  icon: '⚙️' },
  AIML: { color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)', icon: '🤖' },
  CIVIL: { color: '#0f172a', bg: 'rgba(15,23,42,0.1)', icon: '🏗️' },
}

// ─── Student Detail Modal (Enhanced) ───────────────────────────────────────
function StudentModal({ student: rawStudent, allStudents, onClose }) {
  const { isMobile, isTablet } = useResponsive()
  const s = useMemo(() => enrichStudentData(rawStudent, allStudents), [rawStudent, allStudents])
  
  if (!s) return null

  // Derived Trend for Recharts
  const trend = s.attendanceTrend.map((v, i) => ({ name: `W${i + 1}`, val: v }))
  
  // Derived Skills for display
  const skillsList = Object.entries(s.psSkills).map(([name, val]) => ({ name, val }))
  
  // Class Averages (Mocked based on realistic ranges)
  const compare = [
    { name: 'Internal', s: s.internal, avg: 72 },
    { name: 'Activity', s: s.assign, avg: 68 },
    { name: 'Attendance', s: s.attend, avg: 78 }
  ]
  
  // AI Recommendations
  const recs = s.risk === 'High' 
    ? ['Focus on foundational DSA concepts.', 'Attend remedial coding sessions weekly.', 'Improve class attendance to 75%+']
    : s.risk === 'Medium'
    ? ['Practice more LeetCode problems.', 'Participate in department workshops.', 'Maintain current attendance level.']
    : ['Explore advanced system design topics.', 'Target top-tier company interview prep.', 'Mentor peers in technical areas.']

  const labelStyle = { fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', color: T.text3, letterSpacing: '0.04em' }
  const headStyle = { fontSize: '0.95rem', fontWeight: 800, color: T.text, display: 'flex', alignItems: 'center', gap: 8 }
  const cardStyle = { padding: '20px 16px', borderRadius: 24, background: '#fff', border: `1px solid ${T.border}` }

  const summaryItems = [
    { l: 'Dept Rank', v: s.deptRank, c: T.p500, i: '🏆' },
    { l: 'Overall Rank', v: s.overallRank, c: T.success, i: '🌎' },
    { l: 'CGPA', v: s.cgpa, c: T.accent, i: '📊' },
    { l: 'Arrears', v: s.arrears, c: T.danger, i: '⚠️' },
    { l: 'Activity Pts', v: (s.activityPts || 0).toLocaleString(), c: T.warn, i: '⚡' },
    { l: 'Reward Pts', v: (s.rewardPts || 0).toLocaleString(), c: T.p600, i: '🎁' },
    { l: 'LeetCode Solved', v: s.leet || 0, c: T.p500, i: '💻' }
  ]

  return (
    <div onClick={e => e.target === e.currentTarget && onClose()}
      style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(15,23,42,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: isMobile ? 0 : 20 }}>
      <div style={{
        background: '#ffffff', width: '100%', maxWidth: 1200, height: isMobile ? '100vh' : 'auto', maxHeight: isMobile ? '100vh' : '95vh',
        overflowY: 'auto', borderRadius: isMobile ? 0 : 32, padding: isMobile ? 24 : 32, position: 'relative', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)',
        animation: 'dashIn .4s ease-out'
      }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ width: 64, height: 64, borderRadius: 20, background: 'linear-gradient(135deg,#7c3aed,#6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '1.5rem', fontWeight: 800 }}>
              {initials(s.name)}
            </div>
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 850, color: T.text, margin: 0, fontFamily: T.ffD, letterSpacing: '-0.02em' }}>{s.name}</h2>
              <div style={{ color: T.text2, fontSize: '0.82rem', fontWeight: 500, marginTop: 4 }}>{s.reg} · {s.dept} · Batch {s.batch || '2024'}</div>
            </div>
          </div>
          <button onClick={onClose} style={{ width: 36, height: 36, borderRadius: 10, border: `1px solid ${T.border}`, background: '#f8fafc', color: T.text, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', fontWeight: 700 }}
            onMouseEnter={e => e.currentTarget.style.background = '#f1f5f9'} onMouseLeave={e => e.currentTarget.style.background = '#f8fafc'}>✕</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: isMobile || isTablet ? '1fr' : '1.1fr 1fr', gap: 24 }}>

          {/* Left Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

            {/* Academic Summary Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)', gap: 12 }}>
              {summaryItems.map(item => (
                <div key={item.l} style={{ ...cardStyle }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <span style={{ fontSize: '0.9rem' }}>{item.i}</span>
                    <span style={labelStyle}>{item.l}</span>
                  </div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 900, color: T.text, fontFamily: T.ffD }}>{item.v}</div>
                </div>
              ))}
            </div>

            {/* Attendance Trend */}
            <div style={cardStyle}>
              <div style={headStyle}>📈 Attendance Trend (8 Weeks)</div>
              <div style={{ height: 160, marginTop: 20 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: T.text3 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: T.text3 }} domain={[60, 100]} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: T.shadow }} />
                    <Line type="monotone" dataKey="val" stroke={T.p500} strokeWidth={3} dot={{ r: 4, fill: T.p500 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Risk Level Highlight Card */}
            <div style={{ marginTop: 24, padding: '24px', borderRadius: 20, background: s.risk === 'High' ? 'rgba(239, 68, 68, 0.05)' : s.risk === 'Medium' ? 'rgba(234, 179, 8, 0.05)' : 'rgba(16, 185, 129, 0.05)', border: `1px solid ${s.risk === 'High' ? 'rgba(239, 68, 68, 0.1)' : s.risk === 'Medium' ? 'rgba(234, 179, 8, 0.1)' : 'rgba(16, 185, 129, 0.1)'}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <div style={{ width: 12, height: 12, borderRadius: '50%', background: s.risk === 'High' ? T.danger : s.risk === 'Medium' ? T.warn : T.success }}></div>
                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: T.text }}>Risk Analysis</div>
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: T.text, marginBottom: 6 }}>Risk Level: {s.risk}</div>
              <div style={{ fontSize: '0.85rem', color: T.text2, lineHeight: 1.6 }}>{s.riskReason}</div>
            </div>
          </div>

          {/* Right Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

            {/* Problem Solving Skills */}
            <div style={cardStyle}>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.025em', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: '1.2rem' }}>📊</span> PS Skills
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                {skillsList.map(sk => (
                  <div key={sk.name}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.85rem', fontWeight: 700 }}>
                      <span style={{ color: T.text }}>{sk.name}</span>
                      <span style={{ color: sk.val >= 75 ? T.success : sk.val >= 50 ? T.warn : T.danger }}>{sk.val}%</span>
                    </div>
                    <div style={{ height: 6, background: '#f1f5f9', borderRadius: 10, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${sk.val}%`, background: sk.val >= 75 ? T.success : sk.val >= 50 ? T.warn : T.danger, borderRadius: 10 }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Comparison */}
            <div style={cardStyle}>
              <div style={headStyle}>⚖️ Class Average Comparison</div>
              <div style={{ height: 160, marginTop: 20 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={compare} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: T.text3 }} />
                    <YAxis hide domain={[0, 100]} />
                    <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: T.shadow }} />
                    <Bar dataKey="s" fill={T.p500} radius={[4, 4, 0, 0]} barSize={24} name="Student" />
                    <Bar dataKey="avg" fill="#e2e8f0" radius={[4, 4, 0, 0]} barSize={24} name="Class Avg" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* AI Recommendations */}
            <div style={{ ...cardStyle, background: `linear-gradient(135deg, ${T.p500}08, ${T.accent}08)`, border: `1px dashed ${T.p500}` }}>
              <div style={headStyle}>🤖 Smart Recommendations</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
                {recs.map((r, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <div style={{ width: 18, height: 18, borderRadius: 6, background: T.p500, color: '#fff', fontSize: '0.65rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{i + 1}</div>
                    <div style={{ fontSize: '0.82rem', color: T.text2, fontWeight: 500 }}>{r}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Admin Dashboard ────────────────────────────────────────────────────────
export default function AdminDashboard({ students: rawStudents = [], feedback = [] }) {
  const { isMobile, isTablet } = useResponsive()
  const students = useMemo(() => (rawStudents || []).map(s => enrichStudentData(s, rawStudents)), [rawStudents])
  const [search, setSearch] = useState('')
  const [riskFilter, setRiskFilter] = useState('')
  const [deptFilter, setDeptFilter] = useState('')
  const [batchFilter, setBatchFilter] = useState('')
  const [selected, setSelected] = useState(null)
  const [view, setView] = useState('overview') // 'overview' or 'feedback'
  const [lastViewed, setLastViewed] = useState(() => Number(localStorage.getItem('admin_last_feedback_view') || 0))
  
  const newFeedbackCount = useMemo(() => {
    if (view === 'feedback') return 0
    return feedback.filter(f => new Date(f.createdAt).getTime() > lastViewed).length
  }, [feedback, lastViewed, view])

  const hasNewFeedback = newFeedbackCount > 0

  const handleViewChange = (newView) => {
    setView(newView)
    if (newView === 'feedback') {
      const now = Date.now()
      setLastViewed(now)
      localStorage.setItem('admin_last_feedback_view', String(now))
    }
  }

  const [showHighRisk, setShowHighRisk] = useState(false)
  const [highRiskDept, setHighRiskDept] = useState('')
  const [barMetric, setBarMetric] = useState('score')

  const riskCounts = useMemo(() => getRiskCounts(students), [students])
  const avgAttendance = useMemo(() => getAverageAttendance(students), [students])
  const avgInternal = useMemo(() => getAverageInternalScore(students), [students])
  const placementReadyCount = useMemo(() => getPlacementReadyCount(students), [students])
  const placementReadyPct = Math.round((placementReadyCount / (students.length || 1)) * 100)
  const activePct = useMemo(() => getActiveStudentsPct(students), [students])

  const topStudent = useMemo(() => [...students].sort((a, b) => (b.score || 0) - (a.score || 0))[0], [students])
  const lastStudent = useMemo(() => [...students].sort((a, b) => (a.score || 0) - (b.score || 0))[0], [students])

  const filtered = useMemo(() => students.filter(s => {
    const matchSearch = (s.name || '').toLowerCase().includes(search.toLowerCase()) || (s.reg || '').toLowerCase().includes(search.toLowerCase())
    const matchRisk = riskFilter ? s.risk === riskFilter : true
    const matchDept = deptFilter ? s.dept === deptFilter : true
    const matchBatch = batchFilter ? s.batch === batchFilter : true
    return matchSearch && matchRisk && matchDept && matchBatch
  }).sort((a, b) => (b.score || 0) - (a.score || 0)), [riskFilter, search, deptFilter, batchFilter, students])

  const barData = useMemo(
    () => ({
      score: buildMetricDistribution(students, 'score'),
      attendance: buildMetricDistribution(students, 'attendance'),
      leet: buildMetricDistribution(students, 'leet'),
    }),
    [students]
  )

  const trendData = [
    { name: 'Week 1', score: 68, risk: 25 },
    { name: 'Week 2', score: 72, risk: 22 },
    { name: 'Week 3', score: 70, risk: 24 },
    { name: 'Week 4', score: 75, risk: 20 },
    { name: 'Week 5', score: 78, risk: 18 },
    { name: 'Week 6', score: 82, risk: 15 },
  ]

  const pieData = [
    { name: 'Low Risk', value: riskCounts.Low, color: T.success },
    { name: 'Medium Risk', value: riskCounts.Medium, color: T.warn },
    { name: 'High Risk', value: riskCounts.High, color: T.danger },
  ]

  const deptData = useMemo(() => buildDepartmentData(students), [students])

  const CustomTT = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null
    return (
      <div style={{ ...card(), padding: '9px 13px', border: `1px solid ${T.border2}`, fontSize: '0.76rem', background: '#fff' }}>
        <div style={{ fontWeight: 700, marginBottom: 4 }}>{label || payload[0]?.name}</div>
        {payload.map(p => <div key={p.name} style={{ color: p.color }}>{p.name || 'Count'}: <b>{p.value}</b></div>)}
      </div>
    )
  }

  return (
    <>
      {selected && <StudentModal student={selected} allStudents={students} onClose={() => setSelected(null)} />}

      <div style={{ padding: isMobile ? '16px' : isTablet ? '20px 24px' : '24px 32px', maxWidth: 1440, margin: '0 auto', background: '#f8fafc', minHeight: '100vh', animation: 'dashIn .5s ease' }}>

        {/* Header Section */}
        <div style={{ marginBottom: 28, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontFamily: T.ffD, fontSize: isMobile ? '1.5rem' : '1.85rem', fontWeight: 850, color: T.text, marginBottom: 4, letterSpacing: '-0.02em' }}>Academic Intelligence</h1>
            <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
              <button 
                onClick={() => handleViewChange('overview')}
                style={{ background: 'none', border: 'none', padding: '4px 0', fontSize: '0.9rem', fontWeight: 700, color: view === 'overview' ? T.p600 : T.text3, borderBottom: view === 'overview' ? `2px solid ${T.p500}` : '2px solid transparent', cursor: 'pointer', transition: 'all .2s' }}
              >Overview</button>
              <button 
                onClick={() => handleViewChange('feedback')}
                style={{ 
                  background: 'none', 
                  border: 'none', 
                  padding: '4px 0', 
                  fontSize: '0.9rem', 
                  fontWeight: 700, 
                  color: view === 'feedback' ? T.p600 : T.text3, 
                  borderBottom: view === 'feedback' ? `2px solid ${T.p500}` : '2px solid transparent', 
                  cursor: 'pointer', 
                  transition: 'all .2s',
                  position: 'relative',
                  ...(hasNewFeedback && view !== 'feedback' ? { animation: 'pulseRed 2s infinite' } : {})
                }}
              >
                Feedback {newFeedbackCount > 0 && <span style={{ padding: '2px 6px', borderRadius: 6, background: '#ef4444', color: 'white', fontSize: '0.65rem', marginLeft: 4 }}>{newFeedbackCount}</span>}
                {hasNewFeedback && view !== 'feedback' && <span style={{ position: 'absolute', top: -2, right: -8, width: 8, height: 8, borderRadius: '50%', background: '#ef4444', border: '2px solid #fff' }} />}
              </button>
            </div>
            <style>{`
              @keyframes pulseRed {
                0% { text-shadow: 0 0 0 rgba(239, 68, 68, 0); }
                50% { text-shadow: 0 0 8px rgba(239, 68, 68, 0.4); color: #ef4444; }
                100% { text-shadow: 0 0 0 rgba(239, 68, 68, 0); }
              }
            `}</style>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 8, marginRight: 8 }}>
              <button style={{ padding: '8px 16px', borderRadius: 10, border: `1px solid ${T.border}`, background: '#fff', color: T.text, fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
                onClick={() => alert('Exporting PDF Report...')}>📄 Export PDF</button>
              <button style={{ padding: '8px 16px', borderRadius: 10, border: `1px solid ${T.border}`, background: '#fff', color: T.text, fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
                onClick={() => alert('Exporting CSV Data...')}>📊 Export CSV</button>
            </div>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}>🔍</span>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or ID..."
                style={{ padding: '10px 14px 10px 38px', borderRadius: 12, border: `1px solid ${T.border}`, background: '#fff', color: T.text, fontSize: '0.85rem', outline: 'none', width: isMobile ? '100%' : 220, transition: 'all 0.2s' }} />
            </div>
            <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)}
              style={{ padding: '10px 14px', borderRadius: 12, border: `1px solid ${T.border}`, background: '#fff', color: T.text, fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', outline: 'none' }}>
              <option value="">All Departments</option>
              {['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'AIML', 'CIVIL'].map(d => <option key={d}>{d}</option>)}
            </select>
            <select value={batchFilter} onChange={e => setBatchFilter(e.target.value)}
              style={{ padding: '10px 14px', borderRadius: 12, border: `1px solid ${T.border}`, background: '#fff', color: T.text, fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', outline: 'none' }}>
              <option value="">All Batches</option>
              {['2024-2028', '2023-2027', '2022-2026'].map(b => <option key={b}>{b}</option>)}
            </select>
            <select value={riskFilter} onChange={e => setRiskFilter(e.target.value)}
              style={{ padding: '10px 14px', borderRadius: 12, border: `1px solid ${T.border}`, background: '#fff', color: T.text, fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', outline: 'none' }}>
              <option value="">All Risk Levels</option>
              {['Low', 'Medium', 'High'].map(r => <option key={r}>{r}</option>)}
            </select>
          </div>
        </div>


        {view === 'overview' ? (
          <>
            {/* KPI Row */}
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(auto-fit, minmax(210px, 1fr))', gap: 20, marginBottom: 28 }}>
              {[
                { icon: '👥', v: String(students.length), l: 'Total Students', d: 'Active Enrollment', c: T.p500 },
                { icon: '⚠️', v: String(riskCounts.High), l: 'High Risk Students', d: 'Action Required', c: T.danger, click: () => setShowHighRisk(true), trend: '-2% ↓' },
                { icon: '⭐', v: topStudent?.name || 'N/A', l: 'Top Performer', d: `Score: ${topStudent?.score || 0}`, c: T.accent, click: () => topStudent && setSelected(topStudent) },
                { icon: '📉', v: lastStudent?.name || 'N/A', l: 'Last Performer', d: `Score: ${lastStudent?.score || 0}`, c: T.danger, click: () => lastStudent && setSelected(lastStudent) },
                { icon: '✅', v: `${avgAttendance}%`, l: 'Avg Attendance', d: 'Cohort Level', c: T.success },
              ].map(s => (
                <div key={s.l} onClick={s.click} style={{ ...card(), padding: '24px', transition: 'all 0.3s ease', position: 'relative', overflow: 'hidden', cursor: s.click ? 'pointer' : 'default', minHeight: 180 }}
                  onMouseEnter={e => { if(s.click) e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.borderColor = s.c }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = T.border }}>
                  <div style={{ position: 'absolute', top: 0, left: 0, width: 4, height: '100%', background: s.c }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: `${s.c}12`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>{s.icon}</div>
                    {s.trend && (
                      <div style={{ fontSize: '0.72rem', fontWeight: 800, padding: '4px 8px', borderRadius: 8, background: '#f8fafc', color: T.success }}>{s.trend}</div>
                    )}
                  </div>
                  <div style={{ fontFamily: T.ffD, fontSize: s.v.length > 12 ? '1.2rem' : '1.75rem', fontWeight: 800, color: T.text, lineHeight: 1.2, wordBreak: 'break-word' }}>{s.v}</div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: T.text3, marginTop: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.l}</div>
                  <div style={{ fontSize: '0.68rem', fontWeight: 600, color: T.text3, marginTop: 4 }}>{s.d}</div>
                </div>
              ))}
            </div>

            {/* Charts Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: isMobile || isTablet ? '1fr' : 'repeat(2, 1fr)', gap: 28, marginBottom: 28 }}>
              <div style={{ ...card(), padding: 24 }}>
                <div style={{ fontFamily: T.ffD, fontWeight: 800, fontSize: '1.1rem', marginBottom: 24, color: T.text }}>🎯 Risk Distribution</div>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                      {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: T.shL }} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '0.75rem', fontWeight: 700 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div style={{ ...card(), padding: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                  <div style={{ fontFamily: T.ffD, fontWeight: 800, fontSize: '1.1rem', color: T.text }}>📊 Distribution</div>
                  <select value={barMetric} onChange={e => setBarMetric(e.target.value)}
                    style={{ padding: '6px 12px', borderRadius: 10, border: `1px solid ${T.border}`, background: '#fff', fontSize: '0.72rem', fontWeight: 700 }}>
                    <option value="score">AI Score</option>
                    <option value="attendance">Attendance</option>
                  </select>
                </div>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={barData[barMetric]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="range" tick={{ fill: T.text3, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: T.text3, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{ fill: 'rgba(0,0,0,0.02)' }} />
                    <Bar dataKey="c" fill={T.p500} radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Student Ranking Table */}
            <div style={{ ...card(), padding: 0, overflow: 'hidden', marginBottom: 28 }}>
              <div style={{ padding: '18px 24px', borderBottom: `1px solid ${T.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontFamily: T.ffD, fontWeight: 800, fontSize: '1.1rem', margin: 0, color: T.text }}>Academic Ranking Table</h3>
                <div style={{ fontSize: '0.8rem', color: T.p500, fontWeight: 700 }}>{filtered.length} students ranked</div>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc' }}>
                      {['Rank', 'Name', 'Dept', 'Attendance', 'Score', 'Status', 'Trend', 'Action'].map(h => (
                        <th key={h} style={{ padding: '14px 24px', textAlign: 'left', fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', color: T.text2, borderBottom: `1px solid ${T.border}` }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((s, i) => {
                      const r = RISK_META[s.risk] || RISK_META.Medium
                      return (
                        <tr key={s.id} onClick={() => setSelected(s)} style={{ borderBottom: `1px solid ${T.border}`, cursor: 'pointer', transition: 'all 0.2s' }}
                          onMouseEnter={e => e.currentTarget.style.background = '#fcfcfd'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                          <td style={{ padding: '16px 24px', fontSize: '0.85rem', color: T.text, fontWeight: 700 }}>#{i + 1}</td>
                          <td style={{ padding: '16px 24px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                              <div style={{ width: 34, height: 34, borderRadius: 10, background: DEPT_META[s.dept]?.color || T.p500, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.75rem' }}>{initials(s.name)}</div>
                              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: T.text }}>{s.name}</div>
                            </div>
                          </td>
                          <td style={{ padding: '16px 24px', fontSize: '0.85rem', color: T.text2 }}>
                            <span style={{ 
                              padding: '4px 10px', 
                              borderRadius: 8, 
                              background: DEPT_META[s.dept]?.bg || '#f1f5f9', 
                              color: DEPT_META[s.dept]?.color || T.text2, 
                              fontWeight: 700,
                              fontSize: '0.75rem',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6
                            }}>
                              {DEPT_META[s.dept]?.icon} {s.dept}
                            </span>
                          </td>
                          <td style={{ padding: '16px 24px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <div style={{ width: 60, height: 5, background: '#eee', borderRadius: 99 }}>
                                <div style={{ height: '100%', width: `${s.attend}%`, background: s.attend >= 75 ? T.success : T.danger, borderRadius: 99 }} />
                              </div>
                              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: T.text }}>{s.attend}%</span>
                            </div>
                          </td>
                          <td style={{ padding: '16px 24px', fontFamily: T.ffD, fontWeight: 800, color: T.p500 }}>{s.score}</td>
                          <td style={{ padding: '16px 24px' }}>
                            <span style={{ padding: '4px 10px', borderRadius: 99, background: r.bg, color: r.color, fontSize: '0.7rem', fontWeight: 800 }}>{s.risk}</span>
                          </td>
                          <td style={{ padding: '16px 24px', fontSize: '1.1rem', color: s.score >= 70 ? T.success : T.danger }}>{s.score >= 70 ? '↗' : '↘'}</td>
                          <td style={{ padding: '16px 24px' }}>
                            <button style={{ padding: '6px 12px', borderRadius: 8, border: `1px solid ${T.border}`, background: '#fff', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer' }}>View</button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Footer Leaderboard */}
            <div style={{ ...card(), padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
                <h3 style={{ fontFamily: T.ffD, fontWeight: 800, fontSize: '1.1rem', margin: 0, color: T.text }}>🏆 Top Performers</h3>
                <span style={{ fontSize: '0.8rem', color: T.text3 }}>Real-time updates</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: 16 }}>
                {[...students].sort((a, b) => b.score - a.score).slice(0, 3).map((s, i) => (
                  <div key={s.id} onClick={() => setSelected(s)} style={{ padding: 16, borderRadius: 16, border: `1px solid ${T.border}`, display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer', transition: 'all 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = T.p500}
                    onMouseLeave={e => e.currentTarget.style.borderColor = T.border}>
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: i === 0 ? 'gold' : i === 1 ? 'silver' : '#cd7f32', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>{i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'}</div>
                    <div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 700, color: T.text }}>{s.name}</div>
                      <div style={{ fontSize: '0.75rem', color: T.text2, fontWeight: 600 }}>Score: {s.score} · {s.dept}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div style={{ ...card(), padding: 28, minHeight: 400 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div style={{ fontFamily: T.ffD, fontWeight: 800, fontSize: '1.2rem', color: T.text }}>Student Feedback History</div>
              <div style={{ fontSize: '0.82rem', color: T.text3, fontWeight: 600 }}>Total: {feedback.length} submissions</div>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {feedback.length === 0 ? (
                <div style={{ padding: '60px 0', textAlign: 'center', color: T.text3 }}>
                  <div style={{ fontSize: '3rem', marginBottom: 12 }}>📬</div>
                  <div>No feedback submitted yet.</div>
                </div>
              ) : (
                feedback.map(fb => (
                  <div key={fb.id} style={{ padding: 20, borderRadius: 20, border: `1px solid ${T.border}`, background: '#fff', position: 'relative' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 38, height: 38, borderRadius: 12, background: 'rgba(139,92,246,0.1)', color: T.p600, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
                          {initials(fb.studentName)}
                        </div>
                        <div>
                          <div style={{ fontSize: '0.9rem', fontWeight: 700, color: T.text }}>{fb.studentName}</div>
                          <div style={{ fontSize: '0.72rem', color: T.text3, fontWeight: 600 }}>{fb.studentReg} · {fb.studentDept}</div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: 2, marginBottom: 4 }}>
                          {[1, 2, 3, 4, 5].map(star => (
                            <span key={star} style={{ fontSize: '0.8rem', color: star <= fb.rating ? '#f59e0b' : '#e2e8f0' }}>⭐</span>
                          ))}
                        </div>
                        <div style={{ fontSize: '0.68rem', color: T.text3 }}>{new Date(fb.createdAt).toLocaleDateString()}</div>
                      </div>
                    </div>
                    <div style={{ fontSize: '0.88rem', color: T.text, lineHeight: 1.6, background: '#f8fafc', padding: '12px 16px', borderRadius: 12 }}>
                      "{fb.text}"
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

      </div>
      {showHighRisk && (
        <HighRiskDialog 
          students={students} 
          onClose={() => setShowHighRisk(false)} 
          onSelectStudent={(s) => { setSelected(s); setShowHighRisk(false); }}
          deptFilter={highRiskDept}
          setDeptFilter={setHighRiskDept}
        />
      )}
    </>
  )
}

function HighRiskDialog({ students, onClose, onSelectStudent, deptFilter, setDeptFilter }) {
  const { isMobile } = useResponsive()
  const highRiskStudents = useMemo(() => {
    return students
      .filter(s => s.risk === 'High' && (deptFilter ? s.dept === deptFilter : true))
      .sort((a, b) => a.score - b.score)
  }, [students, deptFilter])

  return (
    <div onClick={e => e.target === e.currentTarget && onClose()}
      style={{ position: 'fixed', inset: 0, zIndex: 900, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: isMobile ? 0 : 40 }}>
      <div style={{ background: '#fff', width: '100%', maxWidth: 1000, maxHeight: '90vh', borderRadius: 32, overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: T.shL, animation: 'dashIn .3s ease' }}>
        <div style={{ padding: '24px 32px', borderBottom: `1px solid ${T.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 850, color: T.text, margin: 0, fontFamily: T.ffD, display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ color: T.danger }}>⚠️</span> High Risk Student List
            </h2>
            <p style={{ color: T.text3, fontSize: '0.85rem', fontWeight: 500, marginTop: 4 }}>Detailed view of students needing immediate academic intervention</p>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', background: '#f8fafc', border: `1px solid ${T.border}`, borderRadius: 10, padding: '4px 12px' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: T.text3, marginRight: 10, textTransform: 'uppercase' }}>Filter Dept</span>
              <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)}
                style={{ padding: '6px 0', border: 'none', background: 'transparent', color: T.text, fontSize: '0.82rem', fontWeight: 700, outline: 'none', cursor: 'pointer' }}>
                <option value="">All Departments</option>
                {['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'AIML', 'CIVIL'].map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <button onClick={onClose} style={{ width: 36, height: 36, borderRadius: 10, border: `1px solid ${T.border}`, background: '#fff', cursor: 'pointer', fontWeight: 700, transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'} onMouseLeave={e => e.currentTarget.style.background = '#fff'}>✕</button>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '0 32px 32px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 24 }}>
            <thead>
              <tr style={{ position: 'sticky', top: 0, background: '#fff', zIndex: 1 }}>
                {['Rank', 'Name', 'Department', 'Score', 'Attendance', 'Status'].map(h => (
                  <th key={h} style={{ padding: '14px 16px', textAlign: 'left', fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', color: T.text2, borderBottom: `2px solid ${T.border}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {highRiskStudents.map((s, i) => (
                <tr key={s.id} onClick={() => onSelectStudent(s)} style={{ borderBottom: `1px solid ${T.border}`, cursor: 'pointer', transition: 'all 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '16px', fontWeight: 800, color: T.text }}>#{i + 1}</td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: DEPT_META[s.dept]?.color || T.p500, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.7rem' }}>{initials(s.name)}</div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 700, color: T.text }}>{s.name}</div>
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <span style={{ padding: '4px 10px', borderRadius: 8, background: DEPT_META[s.dept]?.bg, color: DEPT_META[s.dept]?.color, fontWeight: 700, fontSize: '0.75rem' }}>{s.dept}</span>
                  </td>
                  <td style={{ padding: '16px', color: T.danger, fontWeight: 800, fontFamily: T.ffD }}>{s.score}</td>
                  <td style={{ padding: '16px', fontSize: '0.85rem', fontWeight: 600, color: T.text2 }}>{s.attend}%</td>
                  <td style={{ padding: '16px' }}>
                    <span style={{ padding: '4px 10px', borderRadius: 99, background: 'rgba(239,68,68,0.1)', color: T.danger, fontSize: '0.7rem', fontWeight: 800 }}>Critical</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {highRiskStudents.length === 0 && (
            <div style={{ padding: 60, textAlign: 'center', color: T.text3, fontSize: '0.9rem', fontWeight: 600 }}>No high-risk students found matching filters.</div>
          )}
        </div>
      </div>
    </div>
  )
}
