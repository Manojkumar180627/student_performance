import { useState, useEffect } from 'react'
import useResponsive from './shared/useResponsive'
import { injectKF } from './shared/Theme'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './shared/firebase'
import { ensureUserProfile, signOutFlow } from './shared/auth'
import { subscribeToStudentProfiles, subscribeToUserProfile, updateUserProfile, subscribeToFeedback } from './shared/store'

import Login           from './Login'
import Navbar          from './shared/Navbar'
import AdminDashboard  from './admin/Dashboard'
import StudentDashboard from './student/Dashboard'
import Predict         from './student/Predict'
import Performance     from './student/Performance'
import Learning        from './student/Learning'
import Profile         from './student/Profile'
import StudentFeedback from './student/Feedback'

// ─── Sample Data for Admin Demo ──────────────────────────────────────────
// ─── Professional Sample Dataset (30 Students) ──────────────────────────
const RAW_STUDENTS = [
  { id: 1, name: "Manojkumar", dept: "AIML", deptRank: "05 / 120", overallRank: "18 / 1700", cgpa: 8.84, arrears: 0, activity: 1240, reward: 850, attendanceTrend: [60, 72, 80, 75, 85, 90, 88, 92], risk: { level: "Medium", msg: "Slight inconsistency in internal scores" }, skills: { c: 40, python: 65, java: 85, aptitude: 40, dsa: 70, comm: 75 } },
  { id: 2, name: "Arun", dept: "CSE", deptRank: "22 / 150", overallRank: "210 / 1700", cgpa: 7.2, arrears: 1, activity: 800, reward: 500, attendanceTrend: [55, 60, 65, 70, 68, 72, 75, 74], risk: { level: "High", msg: "Low attendance and poor coding performance" }, skills: { c: 35, python: 50, java: 55, aptitude: 45, dsa: 40, comm: 60 } },
  { id: 3, name: "Priya", dept: "ECE", deptRank: "02 / 130", overallRank: "10 / 1700", cgpa: 9.3, arrears: 0, activity: 1500, reward: 950, attendanceTrend: [80, 85, 90, 88, 92, 94, 95, 96], risk: { level: "Low", msg: "Consistent academic excellence" }, skills: { c: 75, python: 90, java: 88, aptitude: 85, dsa: 92, comm: 90 } },
  { id: 4, name: "Karthik", dept: "IT", deptRank: "45 / 140", overallRank: "350 / 1700", cgpa: 6.8, arrears: 2, activity: 600, reward: 400, attendanceTrend: [50, 55, 60, 58, 62, 65, 67, 70], risk: { level: "High", msg: "Multiple arrears and low engagement" }, skills: { c: 30, python: 45, java: 40, aptitude: 35, dsa: 38, comm: 55 } },
  { id: 5, name: "Divya", dept: "AIML", deptRank: "01 / 120", overallRank: "03 / 1700", cgpa: 9.8, arrears: 0, activity: 1800, reward: 1200, attendanceTrend: [90, 92, 94, 96, 97, 98, 99, 100], risk: { level: "Low", msg: "Top performer with excellent metrics" }, skills: { c: 90, python: 95, java: 96, aptitude: 92, dsa: 95, comm: 94 } },
  { id: 6, name: "Rahul", dept: "MECH", deptRank: "60 / 110", overallRank: "600 / 1700", cgpa: 6.5, arrears: 3, activity: 500, reward: 300, attendanceTrend: [45, 50, 48, 52, 55, 58, 60, 62], risk: { level: "High", msg: "Very low academic and activity performance" }, skills: { c: 25, python: 30, java: 35, aptitude: 40, dsa: 28, comm: 50 } },
  { id: 7, name: "Sneha", dept: "CSE", deptRank: "10 / 150", overallRank: "120 / 1700", cgpa: 8.7, arrears: 0, activity: 1300, reward: 900, attendanceTrend: [75, 78, 80, 82, 85, 87, 88, 90], risk: { level: "Low", msg: "Good consistency across all metrics" }, skills: { c: 70, python: 85, java: 82, aptitude: 78, dsa: 80, comm: 88 } },
  { id: 8, name: "Vijay", dept: "EEE", deptRank: "55 / 100", overallRank: "500 / 1700", cgpa: 6.9, arrears: 1, activity: 700, reward: 450, attendanceTrend: [60, 62, 65, 67, 70, 72, 74, 76], risk: { level: "Medium", msg: "Average performance, needs improvement" }, skills: { c: 45, python: 55, java: 50, aptitude: 60, dsa: 48, comm: 65 } },
  { id: 9, name: "Anitha", dept: "IT", deptRank: "03 / 140", overallRank: "25 / 1700", cgpa: 9.1, arrears: 0, activity: 1600, reward: 1000, attendanceTrend: [85, 88, 90, 92, 94, 95, 96, 97], risk: { level: "Low", msg: "Strong performance in all subjects" }, skills: { c: 80, python: 88, java: 90, aptitude: 85, dsa: 87, comm: 92 } },
  { id: 10, name: "Suresh", dept: "CIVIL", deptRank: "40 / 90", overallRank: "400 / 1700", cgpa: 7.0, arrears: 1, activity: 750, reward: 480, attendanceTrend: [65, 67, 70, 72, 75, 77, 78, 80], risk: { level: "Medium", msg: "Moderate academic consistency" }, skills: { c: 50, python: 60, java: 55, aptitude: 65, dsa: 52, comm: 68 } },
  { id: 11, name: "Meena", dept: "CSE", deptRank: "08 / 150", overallRank: "105 / 1700", cgpa: 8.9, arrears: 0, activity: 1400, reward: 950, attendanceTrend: [78, 80, 82, 85, 88, 90, 91, 93], risk: { level: "Low", msg: "Strong and consistent" }, skills: { c: 75, python: 88, java: 85, aptitude: 80, dsa: 84, comm: 90 } },
  { id: 12, name: "Ajay", dept: "MECH", deptRank: "70 / 110", overallRank: "750 / 1700", cgpa: 6.2, arrears: 3, activity: 450, reward: 250, attendanceTrend: [40, 45, 50, 52, 55, 57, 60, 62], risk: { level: "High", msg: "Low academic performance" }, skills: { c: 20, python: 35, java: 30, aptitude: 38, dsa: 25, comm: 45 } },
  { id: 13, name: "Ravi", dept: "ECE", deptRank: "20 / 130", overallRank: "230 / 1700", cgpa: 7.8, arrears: 1, activity: 900, reward: 600, attendanceTrend: [70, 72, 75, 78, 80, 82, 85, 87], risk: { level: "Medium", msg: "Needs consistency" }, skills: { c: 60, python: 70, java: 68, aptitude: 65, dsa: 72, comm: 75 } },
  { id: 14, name: "Keerthi", dept: "IT", deptRank: "06 / 140", overallRank: "65 / 1700", cgpa: 9.0, arrears: 0, activity: 1500, reward: 980, attendanceTrend: [82, 85, 88, 90, 92, 94, 95, 96], risk: { level: "Low", msg: "Excellent performance" }, skills: { c: 82, python: 90, java: 88, aptitude: 84, dsa: 89, comm: 91 } },
  { id: 15, name: "Dinesh", dept: "CIVIL", deptRank: "65 / 90", overallRank: "680 / 1700", cgpa: 6.6, arrears: 2, activity: 600, reward: 350, attendanceTrend: [55, 58, 60, 62, 65, 67, 70, 72], risk: { level: "High", msg: "Low engagement" }, skills: { c: 40, python: 45, java: 50, aptitude: 55, dsa: 42, comm: 60 } },
  { id: 16, name: "Harish", dept: "EEE", deptRank: "15 / 100", overallRank: "160 / 1700", cgpa: 8.2, arrears: 0, activity: 1100, reward: 750, attendanceTrend: [75, 78, 80, 83, 85, 87, 89, 90], risk: { level: "Low", msg: "Stable performance" }, skills: { c: 68, python: 75, java: 78, aptitude: 70, dsa: 74, comm: 80 } },
  { id: 17, name: "Nisha", dept: "CSE", deptRank: "12 / 150", overallRank: "140 / 1700", cgpa: 8.5, arrears: 0, activity: 1200, reward: 820, attendanceTrend: [72, 75, 78, 80, 82, 85, 87, 89], risk: { level: "Low", msg: "Consistent growth" }, skills: { c: 72, python: 82, java: 80, aptitude: 76, dsa: 78, comm: 85 } },
  { id: 18, name: "Prakash", dept: "MECH", deptRank: "55 / 110", overallRank: "580 / 1700", cgpa: 6.9, arrears: 2, activity: 650, reward: 420, attendanceTrend: [60, 62, 65, 67, 69, 70, 72, 74], risk: { level: "Medium", msg: "Needs improvement" }, skills: { c: 45, python: 50, java: 52, aptitude: 55, dsa: 48, comm: 60 } },
  { id: 19, name: "Lakshmi", dept: "ECE", deptRank: "07 / 130", overallRank: "88 / 1700", cgpa: 8.9, arrears: 0, activity: 1350, reward: 900, attendanceTrend: [80, 83, 85, 88, 90, 92, 93, 95], risk: { level: "Low", msg: "Excellent consistency" }, skills: { c: 78, python: 88, java: 85, aptitude: 82, dsa: 87, comm: 90 } },
  { id: 20, name: "Gokul", dept: "IT", deptRank: "30 / 140", overallRank: "320 / 1700", cgpa: 7.4, arrears: 1, activity: 850, reward: 550, attendanceTrend: [65, 68, 70, 72, 75, 78, 80, 82], risk: { level: "Medium", msg: "Average performance" }, skills: { c: 60, python: 68, java: 70, aptitude: 65, dsa: 66, comm: 75 } },
  ...Array.from({ length: 10 }, (_, i) => ({
    id: 21 + i,
    name: "Student" + (21 + i),
    dept: ["CSE", "ECE", "IT", "EEE", "MECH", "CIVIL", "AIML"][i % 7],
    deptRank: `${10 + (i * 3)} / 150`,
    overallRank: `${400 + (i * 45)} / 1700`,
    cgpa: (6.5 + Math.random() * 3).toFixed(2),
    arrears: Math.floor(Math.random() * 3),
    activity: Math.floor(500 + Math.random() * 1000),
    reward: Math.floor(300 + Math.random() * 900),
    attendanceTrend: Array.from({ length: 8 }, () => Math.floor(50 + Math.random() * 50)),
    risk: { level: ["Low", "Medium", "High"][Math.floor(Math.random() * 3)], msg: "Auto generated performance" },
    skills: {
      c: Math.floor(30 + Math.random() * 60),
      python: Math.floor(30 + Math.random() * 60),
      java: Math.floor(30 + Math.random() * 60),
      aptitude: Math.floor(30 + Math.random() * 60),
      dsa: Math.floor(30 + Math.random() * 60),
      comm: Math.floor(30 + Math.random() * 60)
    }
  }))
];

const SAMPLE_STUDENTS = RAW_STUDENTS;

// ─── App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [user,       setUser]       = useState(null)   // null = not logged in
  const [activePage, setActivePage] = useState(null)   // current page id
  const [students, setStudents] = useState([])
  const [feedback, setFeedback] = useState([])
  const isStudent = user?.role === 'student'

  const resolveDefaultPage = (role, current) => {
    if (role === 'admin') return 'admin'
    return ['student', 'predict', 'performance', 'learning', 'profile'].includes(current) ? current : 'student'
  }

  // Inject global keyframes on mount
  useEffect(() => { injectKF() }, [])
  useEffect(() => {
    let unsubscribeProfile = () => {}
    let unsubscribeStudents = () => {}
    let unsubscribeFeedback = () => {}

    const unsubscribeAuth = onAuthStateChanged(auth, async authUser => {
      // If we're already in a demo session, don't let firebase clear it
      // unless we specifically want to logout. 
      // We'll rely on the fact that ensureUserProfile will only be called for real Firebase users.
      
      if (!authUser) {
        // If we are already in a demo session, don't clear it
        setUser(prev => {
          if (prev?.uid === 'admin-demo') return prev;
          setStudents([]);
          return null;
        });
        return;
      }

      unsubscribeProfile();
      unsubscribeStudents();

      try {
        const profile = await ensureUserProfile(authUser)
        setUser(profile)
        setActivePage(current => resolveDefaultPage(profile.role, current))

        unsubscribeProfile = subscribeToUserProfile(
          profile,
          nextProfile => {
            if (nextProfile) {
              setUser(nextProfile)
              setActivePage(current => resolveDefaultPage(nextProfile.role, current))
            }
          },
          () => {}
        )

        if (profile.role === 'admin' && profile.uid !== 'admin-demo' && profile.email !== 'naveen@bitsathy.ac.in') {
          unsubscribeStudents = subscribeToStudentProfiles(setStudents, () => setStudents([]))
          unsubscribeFeedback = subscribeToFeedback(setFeedback, () => setFeedback([]))
        } else if (profile.uid === 'admin-demo' || profile.email === 'naveen@bitsathy.ac.in') {
          setStudents(SAMPLE_STUDENTS)
          setFeedback([])
        } else {
          setStudents([])
          setFeedback([])
        }
      } catch (error) {
        console.error(error)
      }
    })

      return () => {
        unsubscribeAuth()
        unsubscribeProfile()
        unsubscribeStudents()
        unsubscribeFeedback()
      }
  }, [])

  // Auto-load sample data for demo session
  useEffect(() => {
    if (user?.uid === 'admin-demo' || user?.email === 'naveen@bitsathy.ac.in') {
      if (students.length !== SAMPLE_STUDENTS.length) {
        setStudents(SAMPLE_STUDENTS)
      }
    }
  }, [user, students.length])

  // ── Handle login ──────────────────────────────────────────────────────
  const handleLogin = (userData) => {
    setUser(userData)
    if (userData.uid === 'admin-demo') {
      setStudents(SAMPLE_STUDENTS)
    }
    setActivePage(userData.role === 'admin' ? 'admin' : 'student')
  }

  // ── Handle logout ─────────────────────────────────────────────────────
  const handleLogout = async () => {
    await signOutFlow()
    setUser(null)
    setActivePage(null)
  }

  // ── Handle student data update ─────────────────────────────────────────
  const handleUpdateStudent = async (updatedFields) => {
    // 1. Update the local 'user' state (for current profile/navbar sync)
    setUser(current => ({ ...current, ...updatedFields }))
    
    // 2. Persist to Firestore if it's a real user
    if (user?.docId && user?.collectionKey && !user?.syncWarning) {
      try {
        await updateUserProfile(user, updatedFields)
      } catch (error) {
        console.error('Failed to update profile in Firestore:', error)
      }
    }

    // 3. Update the 'students' array locally (for rankings/admin sync during demo)
    setStudents(current => current.map(s => {
      const matchUid = user.uid && s.uid === user.uid
      const matchReg = user.reg && s.reg === user.reg
      const matchId = user.id && s.id === user.id
      
      if (matchUid || matchReg || matchId) {
        return { ...s, ...updatedFields }
      }
      return s
    }))
  }

  // ── Navigate ──────────────────────────────────────────────────────────
  const handleNav = (page) => setActivePage(page)

  // ── Render page ───────────────────────────────────────────────────────
  const renderPage = () => {
    switch (activePage) {
      case 'admin':       return <AdminDashboard students={students} feedback={feedback} />
      case 'student':     return <StudentDashboard user={user} />
      case 'predict':     return <Predict user={user} />
      case 'performance': return <Performance user={user} students={students} />
      case 'learning':    return <Learning user={user} />
      case 'profile':     return <Profile user={user} onUpdateStudent={handleUpdateStudent} />
      case 'feedback':    return <StudentFeedback user={user} />
      default:            return <StudentDashboard user={user} />
    }
  }

  // ── Not logged in → show Login ────────────────────────────────────────
  if (!user) {
    return <Login onLogin={handleLogin} />
  }

  // ── Logged in → show dashboard ────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#f8f7ff 0%,#ffffff 40%,#eef2ff 100%)' }}>
      <style>{`
        @media (max-width: 1024px) {
          .ep-page-shell { margin-left: 0 !important; }
        }
      `}</style>
      {/* Fixed ambient background */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden',
        background: `radial-gradient(ellipse 110% 70% at 50% -5%,rgba(139,92,246,.06) 0%,transparent 60%),
                     radial-gradient(ellipse 55% 45% at 90% 65%,rgba(99,102,241,.04) 0%,transparent 55%),
                     radial-gradient(ellipse 50% 40% at 10% 80%,rgba(139,92,246,.05) 0%,transparent 55%),
                     transparent`,
      }}>
        <div style={{ position:'absolute', width:500, height:500, top:-120, left:-110, borderRadius:'50%', filter:'blur(120px)', opacity:.3, background:'radial-gradient(circle,rgba(139,92,246,.15),transparent 70%)', animation:'orbFloat1 20s linear infinite' }}/>
        <div style={{ position:'absolute', width:380, height:380, top:'35%', right:-80, borderRadius:'50%', filter:'blur(100px)', opacity:.25, background:'radial-gradient(circle,rgba(99,102,241,.1),transparent 70%)', animation:'orbFloat2 25s linear infinite' }}/>
      </div>

      {/* Navbar */}
      <div style={{ position: 'relative', zIndex: 10 }}>
        <Navbar
          user={user}
          students={students}
          activePage={activePage}
          onNav={handleNav}
          onLogout={handleLogout}
        />
      </div>

      {/* Page content */}
      <div className="ep-page-shell" style={{ position: 'relative', zIndex: 1, marginLeft: isStudent ? 248 : 0, transition: 'margin-left .25s ease' }} key={activePage}>
        {user?.syncWarning && (
          <div style={{ maxWidth: 1300, margin: '0 auto', padding: '16px 16px 0' }}>
            <div
              style={{
                padding: '12px 16px',
                borderRadius: 12,
                background: 'rgba(245,158,11,.08)',
                border: '1px solid rgba(245,158,11,.2)',
                color: '#92400e',
                fontSize: '0.82rem',
                fontWeight: 600,
              }}
            >
              {user.syncWarning}
            </div>
          </div>
        )}
        {renderPage()}
      </div>
    </div>
  )
}
