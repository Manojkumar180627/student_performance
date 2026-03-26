import { useMemo, useState } from 'react'
import useResponsive from '../shared/useResponsive'
import { T, card } from '../shared/Theme'
import { buildComparisonStats, getStudentProfile, buildTrendData, buildSubjectData, buildWeeklyLeetData } from '../shared/Data'
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, LabelList
} from 'recharts'

function ChartCard({ title, children, right }) {
  return (
    <div style={{ ...card(), padding: 22 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ fontFamily: T.ffD, fontWeight: 700, fontSize: '0.95rem', color: T.text }}>{title}</div>
        {right}
      </div>
      {children}
    </div>
  )
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ ...card(), padding: '10px 14px', border: `1px solid ${T.border2}`, fontSize: '0.78rem', background: 'rgba(255,255,255,0.95)' }}>
      <div style={{ fontWeight: 700, marginBottom: 5, color: T.text }}>{label}</div>
      {payload.map(p => {
        if (p.name === 'External') return null
        return <div key={p.name} style={{ color: p.color, marginBottom: 2 }}>{p.name}: <strong>{p.value}</strong></div>
      })}
    </div>
  )
}

export default function Performance({ user, students = [] }) {
  const [range, setRange] = useState('all')
  const { isMobile, isTablet } = useResponsive()
  const student = getStudentProfile(user)
  const monthly = useMemo(() => buildTrendData(student), [student])
  const subjects = useMemo(() => buildSubjectData(student), [student])
  const leetWeekly = useMemo(() => buildWeeklyLeetData(student), [student])
  const filtered = range === 'all' ? monthly : monthly.slice(-parseInt(range, 10))
  const cohort = students.length ? students : [student]
  const { avgScore, avgAttendance, avgInternal, avgLeet, topScore, topAttendance, topInternal, topLeet } = useMemo(
    () => buildComparisonStats(cohort),
    [cohort]
  )

  return (
    <div style={{ padding: isMobile ? '16px' : isTablet ? '20px 22px' : '24px 28px', maxWidth: 1200, margin: '0 auto', animation: 'dashIn .5s ease' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: T.ffD, fontSize: '1.75rem', fontWeight: 800, marginBottom: 4, color: T.text }}>Performance Analytics</h1>
        <p style={{ color: T.text3, fontSize: '0.85rem' }}>Deep dive into {student.name}&apos;s academic performance across all metrics.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(auto-fit,minmax(160px,1fr))', gap: isMobile ? 10 : 14, marginBottom: 22 }}>
        {[
          { icon:'🎯', val:String(student.score), lbl:'Current AI Score', c:T.p500 },
          { icon:'✅', val:`${student.attend}%`, lbl:'Attendance', c:T.success },
          { icon:'📝', val:String(student.internal), lbl:'Internal Avg', c:T.accent },
          { icon:'📋', val:String(student.assign), lbl:'Assignment Avg', c:T.warn },
          { icon:'💻', val:String(student.leet), lbl:'LeetCode Solved', c:T.p500 },
          { icon:'⭐', val:student.gpa.toFixed(1), lbl:'CGPA', c:'#d97706' },
        ].map(item => (
          <div key={item.lbl} style={{ ...card(), padding: 16 }}>
            <div style={{ fontSize: '1rem', marginBottom: 8 }}>{item.icon}</div>
            <div style={{ fontFamily: T.ffD, fontSize: '1.5rem', fontWeight: 800, color: item.c }}>{item.val}</div>
            <div style={{ fontSize: '0.7rem', color: T.text3, marginTop: 2 }}>{item.lbl}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 20, marginBottom: 20 }}>
        <ChartCard
          title="AI Score Trend Over Time"
          right={
            <select
              value={range}
              onChange={e => setRange(e.target.value)}
              style={{ padding: '5px 10px', borderRadius: 9, border: `1px solid ${T.border}`, background: 'rgba(255,255,255,.6)', color: T.text2, fontSize: '0.76rem', cursor: 'pointer', outline: 'none' }}
            >
              <option value="all">All Months</option>
              <option value="3">Last 3</option>
              <option value="5">Last 5</option>
            </select>
          }
        >
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={filtered} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                {[['g1', T.p500], ['g2', T.accent], ['g3', T.success]].map(([id, color]) => (
                  <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={color} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={color} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(139,92,246,.08)" />
              <XAxis dataKey="month" tick={{ fill: T.text3, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: T.text3, fontSize: 11 }} axisLine={false} tickLine={false} domain={[50, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '0.76rem', color: T.text3 }} />
              <Area type="monotone" dataKey="score" stroke={T.p500} fill="url(#g1)" strokeWidth={2.5} name="AI Score" />
              <Area type="monotone" dataKey="internal" stroke={T.accent} fill="url(#g2)" strokeWidth={2} name="Internal" strokeDasharray="5 3" />
              <Area type="monotone" dataKey="assign" stroke={T.success} fill="url(#g3)" strokeWidth={2} name="Assignment" strokeDasharray="3 3" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile || isTablet ? '1fr' : '1fr 1fr', gap: isMobile ? 16 : 20, marginBottom: 20 }}>
        <ChartCard title="Subject-wise Internal Marks">
          <ResponsiveContainer width="100%" height={320}>
            <BarChart 
              data={subjects} 
              layout="vertical"
              margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(139,92,246,.08)" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} hide />
              <YAxis 
                type="category" 
                dataKey="subject" 
                tick={{ fill: T.text, fontSize: 10, fontWeight: 600 }}
                width={150}
                axisLine={false} 
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(139,92,246,0.05)' }} />
              <Bar 
                dataKey="internal" 
                fill={T.p500} 
                radius={[0, 6, 6, 0]} 
                name="Internal" 
                barSize={24}
              >
                <LabelList dataKey="internal" position="right" offset={10} style={{ fill: T.text2, fontSize: '0.75rem', fontWeight: 700 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Weekly LeetCode Progress">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={leetWeekly} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(139,92,246,.08)" />
              <XAxis dataKey="week" tick={{ fill: T.text3, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: T.text3, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="solved" fill={T.p500} radius={[6, 6, 0, 0]} maxBarSize={24} name="Problems Solved" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

    </div>
  )
}
