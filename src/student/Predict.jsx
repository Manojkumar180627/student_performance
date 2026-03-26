import { useState } from 'react'
import useResponsive from '../shared/useResponsive'
import { T, card } from '../shared/Theme'
import { getStudentProfile } from '../shared/Data'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts'

function CircProgress({ value, size = 130, stroke = 11, color = T.p500 }) {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (value / 100) * circ
  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(139,92,246,.08)" strokeWidth={stroke} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease' }} />
      </svg>
      <div style={{ position: 'absolute', textAlign: 'center' }}>
        <div style={{ fontFamily: T.ffD, fontWeight: 800, fontSize: '1.6rem', color, lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: '0.6rem', color: T.text3, marginTop: 2 }}>/ 100</div>
      </div>
    </div>
  )
}

function InputRow({ label, icon, value, onChange, min = 0, max = 100, unit = '' }) {
  const [focused, setFocused] = useState(false)
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <label style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', color: T.text }}>
          {icon} {label}
        </label>
        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: T.p400 }}>{value}{unit}</span>
      </div>
      <input type="range" min={min} max={max} value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ width: '100%', accentColor: T.p500, cursor: 'pointer', height: 6 }}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 3 }}>
        <span style={{ fontSize: '0.64rem', color: T.text3 }}>{min}{unit}</span>
        <span style={{ fontSize: '0.64rem', color: T.text3 }}>{max}{unit}</span>
      </div>
    </div>
  )
}

export default function Predict({ user }) {
  const { isMobile, isTablet } = useResponsive()
  const student = getStudentProfile(user)
  const [attend,   setAttend]   = useState(student.attend)
  const [internal, setInternal] = useState(student.internal)
  const [assign,   setAssign]   = useState(student.assign)
  const [predicted, setPredicted] = useState(null)
  const [loading,   setLoading]   = useState(false)

  const calcScore = () => Math.round(attend * 0.30 + internal * 0.40 + assign * 0.30)

  const radarData = [
    { subject: 'Attendance',   A: attend },
    { subject: 'Internal',     A: internal },
    { subject: 'Assignments',  A: assign },
        { subject: 'AI Score',     A: predicted ?? calcScore() },
  ]

  const handlePredict = () => {
    setLoading(true)
    setTimeout(() => { setPredicted(calcScore()); setLoading(false) }, 1200)
  }

  const score = predicted ?? calcScore()
  const risk  = score >= 75 ? 'Low' : score >= 55 ? 'Medium' : 'High'
  const riskColor = risk === 'Low' ? T.success : risk === 'Medium' ? T.warn : T.danger
  const riskEmoji = risk === 'Low' ? '🟢' : risk === 'Medium' ? '🟡' : '🔴'

  const insights = [
    attend < 75  && { icon:'⚠️', color:T.danger,  text:'Attendance below 75% — not eligible for exams. Immediate improvement required.' },
    internal < 60 && { icon:'📚', color:T.warn,   text:'Internal marks below 60. Focus on unit tests and assignments.' },
        score >= 80  && { icon:'🚀', color:T.success, text:'Excellent! You are placement-ready. Keep maintaining consistency.' },
    score >= 60 && score < 80 && { icon:'📈', color:T.accent, text:'Good progress! 2-3 months of consistent practice will make you placement-ready.' },
  ].filter(Boolean)

  return (
    <div style={{ padding: isMobile ? '16px' : isTablet ? '20px 22px' : '24px 28px', maxWidth: 1100, margin: '0 auto', animation: 'dashIn .5s ease' }}>

      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: T.ffD, fontSize: isMobile ? '1.3rem' : '1.75rem', fontWeight: 800, marginBottom: 4 }}>✨ AI Score Predictor</h1>
        <p style={{ color: T.text3, fontSize: '0.85rem' }}>Adjust {student.name}&apos;s metrics to predict the next AI performance score in real time.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile || isTablet ? '1fr' : '1fr 1fr', gap: 20 }}>

        {/* Input panel */}
        <div style={{ ...card(), padding: 24 }}>
          <div style={{ fontFamily: T.ffD, fontWeight: 700, fontSize: '1rem', marginBottom: 20, color: T.text }}>📊 Input Your Metrics</div>

          <InputRow label="Attendance"      icon="✅" value={attend}   onChange={setAttend}   unit="%" />
          <InputRow label="Internal Marks"  icon="📝" value={internal} onChange={setInternal} />
          <InputRow label="Assignment Score" icon="📋" value={assign}   onChange={setAssign}   />

          <button
            onClick={handlePredict}
            disabled={loading}
            style={{
              width: '100%', padding: '12px', borderRadius: T.rSm, border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: T.ffB, fontSize: '0.9rem', fontWeight: 700,
              background: 'linear-gradient(135deg,#7e22ce,#a855f7)',
              color: 'white', boxShadow: '0 4px 20px rgba(139,92,246,.4)',
              opacity: loading ? .75 : 1, transition: 'all .2s',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              marginTop: 8,
            }}
          >
            {loading
              ? <><span style={{ width:14, height:14, borderRadius:'50%', border:'2px solid rgba(255,255,255,.3)', borderTopColor:'white', display:'inline-block', animation:'spin .7s linear infinite' }}/> Predicting…</>
              : '✨ Predict My AI Score'}
          </button>
        </div>

        {/* Result panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ ...card(), padding: 24, textAlign: 'center' }}>
            <div style={{ fontFamily: T.ffD, fontWeight: 700, fontSize: '0.95rem', marginBottom: 18, color: T.text }}>🎯 Predicted Score</div>
            <CircProgress value={score} color={riskColor} />
            <div style={{ marginTop: 14 }}>
              <span style={{
                padding: '5px 16px', borderRadius: T.rFull, fontSize: '0.8rem', fontWeight: 700,
                background: `${riskColor}20`, color: riskColor, border: `1px solid ${riskColor}40`,
              }}>{riskEmoji} {risk} Risk</span>
            </div>
            <div style={{ marginTop: 14, fontSize: '0.82rem', color: T.text3, lineHeight: 1.6 }}>
              {risk === 'Low'    && '🎉 You are on track for placements! Keep maintaining this performance.'}
              {risk === 'Medium' && '📈 Good foundation! Improve DSA and consistency to reach placement-ready.'}
              {risk === 'High'   && '🆘 Immediate attention needed. Focus on attendance and internal marks first.'}
            </div>
          </div>

          {/* Metric breakdown */}
          <div style={{ ...card(), padding: 20 }}>
            <div style={{ fontFamily: T.ffD, fontWeight: 700, fontSize: '0.88rem', marginBottom: 14, color: T.text }}>Score Breakdown</div>
            {[
              { l:'Attendance (30%)',    v:Math.round(attend*.30),   max:30, c:T.success },
              { l:'Internal (40%)',      v:Math.round(internal*.40),  max:40, c:T.p500   },
              { l:'Assignments (30%)',   v:Math.round(assign*.30),   max:30, c:T.accent  },
                          ].map(r => (
              <div key={r.l} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: '0.76rem', color: T.text2 }}>{r.l}</span>
                  <span style={{ fontSize: '0.76rem', fontWeight: 700, color: r.c }}>{r.v}/{r.max}</span>
                </div>
                <div style={{ height: 5, background: 'rgba(139,92,246,.08)', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{ height:'100%', width:`${(r.v/r.max)*100}%`, background: r.c, borderRadius: 99 }}/>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Radar chart + insights */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile || isTablet ? '1fr' : '1fr 1fr', gap: 20, marginTop: 20 }}>

        <div style={{ ...card(), padding: 24 }}>
          <div style={{ fontFamily: T.ffD, fontWeight: 700, fontSize: '0.95rem', marginBottom: 14, color: T.text }}>📡 Performance Radar</div>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(139,92,246,.1)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: T.text3, fontSize: 11 }} />
              <Radar dataKey="A" stroke={T.p500} fill={T.p500} fillOpacity={0.2} />
              <Tooltip contentStyle={{ background: 'rgba(255,255,255,0.95)', border: `1px solid ${T.border2}`, borderRadius: T.rSm, color: T.text }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ ...card(), padding: 24 }}>
          <div style={{ fontFamily: T.ffD, fontWeight: 700, fontSize: '0.95rem', marginBottom: 14, color: T.text }}>💡 AI Insights</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {insights.length === 0 && (
              <div style={{ color: T.text3, fontSize: '0.82rem' }}>Adjust the sliders to see personalized insights.</div>
            )}
            {insights.map((ins, i) => (
              <div key={i} style={{
                display: 'flex', gap: 10, alignItems: 'flex-start',
                padding: '11px 13px', borderRadius: 12,
                background: `${ins.color}12`, border: `1px solid ${ins.color}25`,
              }}>
                <span style={{ fontSize: '1rem', flexShrink: 0, marginTop: 1 }}>{ins.icon}</span>
                <span style={{ fontSize: '0.8rem', color: T.text2, lineHeight: 1.5 }}>{ins.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
