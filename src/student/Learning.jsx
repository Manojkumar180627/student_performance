import { useMemo, useState } from 'react'
import useResponsive from '../shared/useResponsive'
import { T, card } from '../shared/Theme'
import { getStudentProfile, buildLearningCards, buildLearningRoadmap } from '../shared/Data'

const CATEGORIES = ['All', 'DSA', 'System Design', 'Practice', 'Languages', 'Strategy']

const CORE_COURSES = [
  { id: '22AM601', icon: '📘', name: 'Natural Language Processing', link: 'https://wiki.bitsathy.ac.in/wiki/AM:22AM601_25-26' },
  { id: '22AM602', icon: '📷', name: 'Computer Vision and Digital Imaging', link: 'https://wiki.bitsathy.ac.in/wiki/AM:22AM602_25-26#Lesson_Plan_and_Schedule' },
  { id: '22AM603', icon: '🧠', name: 'Deep Learning', link: 'https://wiki.bitsathy.ac.in/wiki/AM:_22AM603_25-26#Lesson_Plan_and_Schedule' },
]

const ELECTIVE_COURSES = [
  { id: '22AM005', icon: '🧪', name: 'Software Testing and Automation', link: 'https://wiki.bitsathy.ac.in/wiki/AM:22AM005_25-26#Lesson_Plan_and_Schedule' },
  { id: '22AM014', icon: '🔐', name: 'Modern Cryptography', link: 'https://wiki.bitsathy.ac.in/wiki/AIML:22AM014_25-26#Lesson_Plan_and_Schedule' },
  { id: '22AM034', icon: '📊', name: 'Business Intelligence', link: 'https://wiki.bitsathy.ac.in/wiki/AM:22AM034_25-26#Lesson_Plan_and_Schedule' },
]

function CourseRow({ course }) {
  const [hov, setHov] = useState(false)
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={() => window.open(course.link, '_blank')}
      style={{
        display: 'flex', alignItems: 'center', gap: 14, padding: '12px 14px',
        borderRadius: 16, cursor: 'pointer', transition: 'all .2s ease',
        background: hov ? 'rgba(126,34,206,0.04)' : 'transparent',
        transform: hov ? 'translateX(4px)' : 'none'
      }}
    >
      <div style={{
        width: 36, height: 36, borderRadius: '50%', background: 'rgba(126,34,206,0.08)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0
      }}>
        {course.icon}
      </div>
      <div style={{
        padding: '3px 8px', borderRadius: 6, background: 'rgba(126,34,206,0.1)',
        color: T.p600, fontSize: '0.68rem', fontWeight: 800, fontFamily: T.ffD, flexShrink: 0
      }}>
        {course.id}
      </div>
      <div style={{ fontSize: '0.86rem', fontWeight: 600, color: T.text, flex: 1 }}>
        {course.name}
      </div>
      <div style={{
        color: T.p400, fontSize: '1rem', transition: 'all .2s ease',
        transform: hov ? 'translateX(4px)' : 'none', opacity: hov ? 1 : 0.6
      }}>
        →
      </div>
    </div>
  )
}

function LearnCard({ card: item }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? 'rgba(139,92,246,.04)' : 'rgba(255,255,255,.7)',
        border: `1px solid ${hovered ? T.p600 : T.border}`,
        borderRadius: T.r,
        padding: 18,
        display: 'flex',
        flexDirection: 'column',
        gap: 11,
        transition: 'all .25s',
        transform: hovered ? 'translateY(-4px)' : 'none',
        boxShadow: hovered ? '0 10px 30px rgba(139,92,246,.1)' : '0 2px 12px rgba(139,92,246,.04)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {hovered && <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg,rgba(139,92,246,.04),transparent)', pointerEvents: 'none' }} />}
      <div style={{ width: 44, height: 44, borderRadius: 13, background: item.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem' }}>{item.icon}</div>
      <div style={{ fontFamily: T.ffD, fontSize: '0.92rem', fontWeight: 800, color: T.text }}>{item.title}</div>
      <div style={{ fontSize: '0.76rem', color: T.text3, lineHeight: 1.55, flex: 1 }}>{item.desc}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ flex: 1, height: 5, background: 'rgba(139,92,246,.08)', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${item.prog}%`, background: `linear-gradient(90deg,${T.p800},${T.p400})`, borderRadius: 99 }} />
        </div>
        <span style={{ fontSize: '0.7rem', fontWeight: 700, color: T.p400 }}>{item.prog}%</span>
      </div>
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '7px 13px',
          borderRadius: 10,
          border: `1px solid ${T.p700}`,
          background: hovered ? 'linear-gradient(135deg,#8b5cf6,#6366f1)' : 'rgba(139,92,246,.08)',
          color: hovered ? '#fff' : T.p600,
          fontSize: '0.76rem',
          fontWeight: 700,
          textDecoration: 'none',
          alignSelf: 'flex-start',
        }}
      >
        {item.label}
      </a>
    </div>
  )
}

export default function Learning({ user }) {
  const [category, setCategory] = useState('All')
  const { isMobile, isTablet } = useResponsive()
  const student = getStudentProfile(user)
  const cards = useMemo(() => buildLearningCards(student), [student])
  const roadmap = useMemo(() => buildLearningRoadmap(student), [student])
  const visibleCards = cards.filter(item => category === 'All' || item.category === category)
  const completed = roadmap.filter(step => step.status === 'done').length
  const active = roadmap.filter(step => step.status === 'active').length
  const upcoming = roadmap.filter(step => step.status === 'upcoming').length
  const progressPct = Math.round((completed / roadmap.length) * 100)

  return (
    <div style={{ padding: isMobile ? '16px' : isTablet ? '20px 22px' : '24px 28px', maxWidth: 1200, margin: '0 auto', animation: 'dashIn .5s ease' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: T.ffD, fontSize: isMobile ? '1.3rem' : '1.75rem', fontWeight: 800, marginBottom: 4 }}>Learning Engine</h1>
        <p style={{ color: T.text3, fontSize: '0.85rem' }}>A personalized roadmap for {student.name} based on current academic and coding progress.</p>
      </div>

      {/* Course Listing Section */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)', gap: 24, marginBottom: 28 }}>
        
        {/* Core Courses */}
        <div style={{
          ...card(), padding: 0, borderRadius: 28, position: 'relative', overflow: 'hidden',
          boxShadow: '0 10px 40px rgba(0,0,0,0.04)', border: `1px solid ${T.border2}`
        }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: `linear-gradient(90deg, ${T.p600}, #ec4899)` }} />
          <div style={{ padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <div style={{ width: 4, height: 18, background: T.p500, borderRadius: 4 }} />
              <div style={{ fontFamily: T.ffD, fontWeight: 800, fontSize: '0.88rem', letterSpacing: '.05em', color: T.text }}>CORE COURSES</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {CORE_COURSES.map(c => <CourseRow key={c.id} course={c} />)}
            </div>
          </div>
        </div>

        {/* Professional Electives */}
        <div style={{
          ...card(), padding: 0, borderRadius: 28, position: 'relative', overflow: 'hidden',
          boxShadow: '0 10px 40px rgba(0,0,0,0.04)', border: `1px solid ${T.border2}`
        }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: `linear-gradient(90deg, #ec4899, #f43f5e)` }} />
          <div style={{ padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <div style={{ width: 4, height: 18, background: '#ec4899', borderRadius: 4 }} />
              <div style={{ fontFamily: T.ffD, fontWeight: 800, fontSize: '0.88rem', letterSpacing: '.05em', color: T.text }}>PROFESSIONAL ELECTIVES</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {ELECTIVE_COURSES.map(c => <CourseRow key={c.id} course={c} />)}
            </div>
          </div>
        </div>

      </div>

      <div style={{ display: 'flex', gap: 6, marginBottom: 18, flexWrap: 'wrap' }}>
        {CATEGORIES.map(item => (
          <button
            key={item}
            onClick={() => setCategory(item)}
            style={{
              padding: '6px 16px',
              borderRadius: T.rFull,
              border: `1px solid ${category === item ? T.p500 : T.border}`,
              background: category === item ? 'rgba(139,92,246,.1)' : 'rgba(255,255,255,.6)',
              color: category === item ? T.p600 : T.text3,
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {item}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 14 }}>
        {visibleCards.map(item => <LearnCard key={item.id} card={item} />)}
      </div>
    </div>
  )
}
