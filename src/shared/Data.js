export const ADMIN_ACCOUNT = {
  reg: 'ADMIN001',
}

export const RISK_META = {
  Low: { bg: 'rgba(16,185,129,0.13)', color: '#34d399', bar: '#10b981' },
  Medium: { bg: 'rgba(245,158,11,0.13)', color: '#fbbf24', bar: '#f59e0b' },
  High: { bg: 'rgba(239,68,68,0.13)', color: '#f87171', bar: '#ef4444' },
}

const LEARN_CARDS = [
  { id: 1, icon: '🧩', title: 'Data Structures & Algorithms', desc: 'Master arrays, trees, graphs, and dynamic programming with curated problems.', prog: 54, color: 'rgba(168,85,247,0.15)', url: 'https://leetcode.com/problemset/', label: 'Start on LeetCode', category: 'DSA' },
  { id: 2, icon: '🏗️', title: 'System Design', desc: 'Scalable architecture, load balancing, and distributed systems patterns.', prog: 30, color: 'rgba(6,182,212,0.15)', url: 'https://www.youtube.com/results?search_query=system+design+interview', label: 'Watch on YouTube', category: 'System Design' },
  { id: 3, icon: '⚙️', title: 'Daily Practice', desc: 'Daily coding challenges to sharpen problem-solving speed and accuracy.', prog: 62, color: 'rgba(16,185,129,0.15)', url: 'https://leetcode.com/study-plan/', label: 'Practice Now', category: 'Practice' },
  { id: 4, icon: '🎯', title: 'Interview Strategy', desc: 'Mock interviews, resume tips, and company-specific preparation guides.', prog: 40, color: 'rgba(245,158,11,0.15)', url: 'https://www.geeksforgeeks.org/company-wise-interview-experience/', label: 'Explore Resources', category: 'Strategy' },
  { id: 5, icon: '🐍', title: 'Python Advanced', desc: 'Decorators, generators, async programming, and data science libraries.', prog: 65, color: 'rgba(168,85,247,0.12)', url: 'https://www.geeksforgeeks.org/python-programming-language/', label: 'Learn Python', category: 'Languages' },
  { id: 6, icon: '☕', title: 'Java Fundamentals', desc: 'OOP, collections, multi-threading, and Spring Framework basics.', prog: 35, color: 'rgba(239,68,68,0.10)', url: 'https://www.geeksforgeeks.org/java/', label: 'Learn Java', category: 'Languages' },
]

const SUBJECTS = [
  '22AM601 Natural Language Processing', 
  '22AM602 Computer Vision and Digital Imaging', 
  '22AM603 Deep Learning', 
  '22AM005 Software Testing and Automation', 
  '22AM014 Modern Cryptography', 
  '22AM034 Business Intelligence'
]
const ROADMAP_TOPICS = [
  'Master Arrays & Strings',
  'Trees, Graphs & Recursion',
  'Dynamic Programming',
  'System Design Fundamentals',
  'Mock Interviews & Resume Prep',
  'Company-specific Practice',
]

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

const hashString = value =>
  Array.from(String(value || '')).reduce((acc, char, index) => acc + char.charCodeAt(0) * (index + 1), 0)

const buildRisk = score => (score >= 75 ? 'Low' : score >= 55 ? 'Medium' : 'High')

const buildSeed = value => hashString(value) || 1

const toSerializableNumber = (value, fallback = 0) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

export const initials = name =>
  String(name || '')
    .split(' ')
    .filter(Boolean)
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

export const getStudentBatch = (reg, joinedYear, batch) => {
  if (batch) return batch
  if (joinedYear) return `${joinedYear}-${Number(joinedYear) + 4}`
  const yearPrefix = Number(String(reg || '').slice(0, 2))
  return yearPrefix ? `20${yearPrefix}-20${yearPrefix + 4}` : 'N/A'
}

export const getStudentPhone = (reg, phone) => {
  if (phone) return phone
  const digits = String(reg || '').replace(/\D/g, '').padEnd(5, '0').slice(-5)
  return `+91 900${digits.slice(0, 2)} ${digits.slice(2)}0`
}

export const createUserProfileData = ({ uid, identity, existing = {} }) => {
  const seed = buildSeed(identity.email)
  const attend = clamp(existing.attend ?? 68 + (seed % 28), 45, 98)
  const internal = clamp(existing.internal ?? 52 + (seed % 34), 35, 96)
  const assign = clamp(existing.assign ?? 56 + ((seed * 3) % 30), 38, 98)
  const leet = clamp(existing.leet ?? 8 + ((seed * 7) % 112), 0, 180)
  const gpaBase = existing.gpa ?? (6 + ((seed % 34) / 10))
  const gpa = clamp(Number(gpaBase.toFixed(1)), 5, 9.8)
  const computedScore = Math.round(attend * 0.25 + internal * 0.35 + assign * 0.25 + Math.min(leet, 100) * 0.15)
  const score = clamp(existing.score ?? computedScore, 0, 100)
  const profile = {
    uid,
    authUid: uid,
    docId: existing.docId || identity.usernameSlug,
    collectionKey: existing.collectionKey || (identity.role === 'admin' ? 'admins' : 'students'),
    name: existing.name || identity.name,
    email: identity.email,
    role: identity.role,
    reg: existing.reg || identity.reg,
    dept: existing.dept || identity.dept,
    batch: getStudentBatch(existing.reg || identity.reg, existing.joinedYear || identity.joinedYear, existing.batch || identity.batch),
    joinedYear: existing.joinedYear || identity.joinedYear || null,
    usernameSlug: identity.usernameSlug,
    phone: getStudentPhone(existing.reg || identity.reg, existing.phone),
    bio:
      existing.bio ||
      (identity.role === 'admin'
        ? 'Academic administrator coordinating student progress and placement readiness.'
        : `BITSATHY ${identity.dept} student focused on academic consistency, coding discipline, and placement readiness.`),
  }

  if (identity.role === 'admin') {
    return {
      ...profile,
      risk: 'Low',
    }
  }

  return {
    ...profile,
    attend,
    internal,
    assign,
    score,
    risk: existing.risk || buildRisk(score),
    leet,
    gpa,
  }
}

export const normalizeStudentProfile = user => {
  if (!user) return null

  if (user.role === 'admin') {
    return {
      uid: user.uid || '',
      authUid: user.authUid || user.uid || '',
      docId: user.docId || user.usernameSlug || '',
      collectionKey: user.collectionKey || 'admins',
      name: user.name || 'Admin',
      email: user.email || '',
      role: 'admin',
      reg: user.reg || ADMIN_ACCOUNT.reg,
      dept: user.dept || 'Administration',
      batch: user.batch || null,
      joinedYear: user.joinedYear || null,
      usernameSlug: user.usernameSlug || '',
      phone: user.phone || '',
      bio: user.bio || 'Academic administrator coordinating student progress and placement readiness.',
      risk: 'Low',
    }
  }

  const attend = clamp(toSerializableNumber(user.attend, 0), 0, 100)
  const internal = clamp(toSerializableNumber(user.internal, 0), 0, 100)
  const assign = clamp(toSerializableNumber(user.assign, 0), 0, 100)
  const score = clamp(toSerializableNumber(user.score, 0), 0, 100)
  const leet = clamp(toSerializableNumber(user.leet, 0), 0, 999)
  const gpa = clamp(toSerializableNumber(user.gpa, 0), 0, 10)

  return {
    uid: user.uid || '',
    authUid: user.authUid || user.uid || '',
    docId: user.docId || user.usernameSlug || '',
    collectionKey: user.collectionKey || 'students',
    name: user.name || 'Student',
    email: user.email || '',
    role: 'student',
    reg: user.reg || 'N/A',
    dept: user.dept || 'CSE',
    batch: getStudentBatch(user.reg, user.joinedYear, user.batch),
    joinedYear: user.joinedYear || null,
    usernameSlug: user.usernameSlug || '',
    phone: getStudentPhone(user.reg, user.phone),
    bio:
      user.bio ||
      `BITSATHY ${user.dept || 'CSE'} student focused on academic consistency, coding discipline, and placement readiness.`,
    attend,
    internal,
    assign,
    score,
    risk: user.risk || buildRisk(score),
    leet,
    gpa: Number(gpa.toFixed(1)),
  }
}

export const getStudentProfile = user => normalizeStudentProfile(user)

export const getRiskCounts = students =>
  students.reduce(
    (acc, student) => {
      const key = student.risk || 'Medium'
      acc[key] = (acc[key] || 0) + 1
      return acc
    },
    { Low: 0, Medium: 0, High: 0 }
  )

export const getAverageAttendance = students =>
  Math.round(students.reduce((sum, student) => sum + toSerializableNumber(student.attend, 0), 0) / (students.length || 1))

export const getAverageInternalScore = students =>
  Math.round(students.reduce((sum, student) => sum + toSerializableNumber(student.internal, 0), 0) / (students.length || 1))

export const getPlacementReadyCount = students =>
  students.filter(student => student.score >= 75 && student.attend >= 75 && student.internal >= 70).length

export const getActiveStudentsPct = students => {
  // Mock logic: 85% + some variance
  const seed = students.length > 0 ? (toSerializableNumber(students[0].score, 0) % 10) : 5
  return 85 + (seed % 6)
}

export const getStudentSkills = student => [
  { name: 'C Programming', pct: 40 },
  { name: 'Python', pct: 65 },
  { name: 'Java', pct: 85 },
  { name: 'Aptitude', pct: 40 },
  { name: 'DSA', pct: 70 },
  { name: 'Communication', pct: 75 },
]

export const getStudentAchievements = student => [
  { icon: '🥇', label: 'Top 10%', earned: student.gpa >= 8.8 },
  { icon: '🔥', label: 'Low Risk', earned: student.risk === 'Low' },
  { icon: '💻', label: '50 Solved', earned: student.leet >= 50 },
  { icon: '🎯', label: '80+ Score', earned: student.score >= 80 },
  { icon: '📚', label: 'Consistent', earned: student.attend >= 85 },
  { icon: '🚀', label: 'Placement', earned: student.score >= 85 && student.internal >= 80 },
]

export const buildTrendData = student => {
  const seed = buildSeed(student.uid || student.email || student.reg)
  const scoreBase = Math.max(student.score - 18, 40)
  const internalBase = Math.max(student.internal - 16, 38)
  const attendBase = Math.max(student.attend - 8, 60)
  const assignBase = Math.max(student.assign - 14, 42)

  return ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'].map((month, index) => ({
    month,
    score: clamp(scoreBase + index * 3 + ((seed + index) % 3) - 1, 0, 100),
    internal: clamp(internalBase + index * 3 + ((seed + index * 2) % 4) - 1, 0, 100),
    attend: clamp(attendBase + index + ((seed + index) % 2), 0, 100),
    assign: clamp(assignBase + index * 2 + ((seed + index * 3) % 3) - 1, 0, 100),
  }))
}

export const buildWeeklyLeetData = student => {
  const solvedPerWeek = Math.max(1, Math.round(student.leet / 8))
  return Array.from({ length: 8 }, (_, index) => ({
    week: `W${index + 1}`,
    solved: Math.max(1, solvedPerWeek + ((index % 3) - 1) * 2 + (index > 4 ? 1 : 0)),
  }))
}

export const buildSubjectData = student =>
  SUBJECTS.map((subject, index) => {
    const offset = index * 3
    const internal = clamp(student.internal + 9 - offset, 45, 100)
    const external = clamp(student.score + 6 - offset, 40, 100)
    return { subject, internal, external }
  })

export const buildLearningCards = student =>
  LEARN_CARDS.map(card => {
    const progressMap = {
      DSA: Math.min(100, Math.round((student.leet / 120) * 100)),
      'System Design': Math.min(100, Math.round((student.score + student.internal) / 2) - 18),
      Practice: Math.min(100, Math.round((student.assign + student.leet / 2) / 1.2)),
      Strategy: Math.min(100, Math.round((student.score + student.attend) / 2) - 20),
      Languages: Math.min(100, Math.round((student.internal + student.assign) / 2)),
    }

    return { ...card, prog: Math.max(15, progressMap[card.category] || card.prog) }
  })

export const buildLearningRoadmap = student => {
  const progress = Math.max(1, Math.min(6, Math.ceil(student.score / 20)))

  return ROADMAP_TOPICS.map((title, index) => ({
    step: index + 1,
    title,
    status: index + 1 < progress ? 'done' : index + 1 === progress ? 'active' : 'upcoming',
    days: `${7 + (index % 3) * 3} days`,
  }))
}

export const buildPlanner = student => {
  const baseTopics = [
    ['Arrays', 'Sorting'],
    ['Recursion', 'DP'],
    ['OOP', 'Core Subject'],
    ['Aptitude', student.leet >= 50 ? 'Mock Interview' : 'Practice Set'],
    ['System Design'],
    ['LeetCode', 'Review'],
    ['Rest', student.risk === 'Low' ? 'Reflection' : 'Recovery'],
  ]
  const today = new Date()
  const monday = new Date(today)
  monday.setDate(today.getDate() - today.getDay() + 1)

  return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => {
    const current = new Date(monday)
    current.setDate(monday.getDate() + index)

    return {
      day,
      date: current.getDate(),
      topics: baseTopics[index],
      state: current.toDateString() === today.toDateString() ? 'today' : current < today ? 'done' : 'upcoming',
    }
  })
}

export const buildNotifications = (user, students = []) => {
  if (user?.role === 'admin') {
    const riskCounts = getRiskCounts(students)
    const topStudent = [...students].sort((a, b) => b.score - a.score)[0]
    const avgAttendance = getAverageAttendance(students)
    return [
      {
        id: 'admin-risk',
        icon: '⚠️',
        title: `${riskCounts.High} high risk students`,
        desc:
          students.length > 0
            ? 'Review flagged students and assign mentoring support.'
            : 'Student records will appear here as soon as Firestore student profiles are available.',
        time: 'Just now',
        color: 'rgba(239,68,68,0.15)',
        read: false,
      },
      {
        id: 'admin-top',
        icon: '🏆',
        title: topStudent ? `${topStudent.name} leads the cohort` : 'No top performer yet',
        desc: topStudent
          ? `Current top score is ${topStudent.score} with ${topStudent.attend}% attendance.`
          : 'Create student profiles in Firestore to unlock live rankings.',
        time: '1h ago',
        color: 'rgba(16,185,129,0.15)',
        read: false,
      },
      {
        id: 'admin-summary',
        icon: '📊',
        title: 'Department summary updated',
        desc:
          students.length > 0
            ? `Average attendance is ${avgAttendance}% across ${students.length} students.`
            : 'No student metrics available in Firestore yet.',
        time: 'Today',
        color: 'rgba(6,182,212,0.15)',
        read: true,
      },
    ]
  }

  const student = getStudentProfile(user)
  if (!student) return []

  return [
    {
      id: 'student-plan',
      icon: '📌',
      title: 'Today plan is ready',
      desc: `Focus on ${student.leet >= 50 ? 'mock interviews' : 'practice problems'} and maintain your ${student.attend}% attendance discipline.`,
      time: 'Just now',
      color: 'rgba(6,182,212,0.15)',
      read: false,
    },
    {
      id: 'student-score',
      icon: '🎯',
      title: `Current score ${student.score}`,
      desc: `You are in ${student.risk.toLowerCase()} risk. Keep assignment performance at ${student.assign}.`,
      time: '2h ago',
      color: 'rgba(168,85,247,0.15)',
      read: false,
    },
    {
      id: 'student-code',
      icon: '💻',
      title: 'Coding target updated',
      desc: `Next milestone is ${Math.max(0, 100 - student.leet)} more problems to reach 100 solved.`,
      time: 'Today',
      color: 'rgba(16,185,129,0.15)',
      read: true,
    },
  ]
}

export const generateHeatmap = (yearVal, student) => {
  const year = yearVal === 'current' ? new Date().getFullYear() : parseInt(yearVal, 10)
  const today = new Date()
  const data = {}
  const date = new Date(year, 0, 1)
  const end = yearVal === 'current' ? today : new Date(year, 11, 31)
  const seed = buildSeed(student?.uid || student?.email || year)

  while (date <= end) {
    const key = date.toISOString().slice(0, 10)
    const variance = (seed + date.getDate() + date.getMonth() * 5) % 6
    data[key] = variance
    date.setDate(date.getDate() + 1)
  }

  return data
}

export const buildMetricDistribution = (students, metric) => {
  const values = students.map(student => {
    if (metric === 'attendance') return clamp(toSerializableNumber(student.attend, 0), 0, 100)
    if (metric === 'leet') return Math.max(0, toSerializableNumber(student.leet, 0))
    return clamp(toSerializableNumber(student.score, 0), 0, 100)
  })

  const buckets =
    metric === 'attendance'
      ? [
          { range: '<60', min: -Infinity, max: 59 },
          { range: '60-70', min: 60, max: 70 },
          { range: '71-80', min: 71, max: 80 },
          { range: '81-90', min: 81, max: 90 },
          { range: '91+', min: 91, max: Infinity },
        ]
      : metric === 'leet'
        ? [
            { range: '0-10', min: 0, max: 10 },
            { range: '11-30', min: 11, max: 30 },
            { range: '31-60', min: 31, max: 60 },
            { range: '61-100', min: 61, max: 100 },
            { range: '100+', min: 101, max: Infinity },
          ]
        : [
            { range: '0-40', min: 0, max: 40 },
            { range: '41-60', min: 41, max: 60 },
            { range: '61-75', min: 61, max: 75 },
            { range: '76-85', min: 76, max: 85 },
            { range: '86-95', min: 86, max: 95 },
            { range: '96+', min: 96, max: Infinity },
          ]

  return buckets.map(bucket => ({
    range: bucket.range,
    c: values.filter(value => value >= bucket.min && value <= bucket.max).length,
  }))
}

export const buildDepartmentData = students => {
  const map = new Map()

  students.forEach(student => {
    const current = map.get(student.dept) || { dept: student.dept, avg: 0, count: 0, sum: 0 }
    current.count += 1
    current.sum += student.score
    map.set(student.dept, current)
  })

  return Array.from(map.values())
    .map(item => ({ dept: item.dept, count: item.count, avg: Math.round(item.sum / item.count) }))
    .sort((a, b) => b.avg - a.avg)
}

export const buildComparisonStats = students => {
  const safeMax = value => Math.max(1, value)
  return {
    avgScore: Math.round(students.reduce((sum, item) => sum + item.score, 0) / (students.length || 1)),
    avgAttendance: Math.round(students.reduce((sum, item) => sum + item.attend, 0) / (students.length || 1)),
    avgInternal: Math.round(students.reduce((sum, item) => sum + item.internal, 0) / (students.length || 1)),
    avgLeet: Math.round(students.reduce((sum, item) => sum + item.leet, 0) / (students.length || 1)),
    topScore: safeMax(Math.max(...students.map(item => item.score), 0)),
    topAttendance: safeMax(Math.max(...students.map(item => item.attend), 0)),
    topInternal: safeMax(Math.max(...students.map(item => item.internal), 0)),
    topLeet: safeMax(Math.max(...students.map(item => item.leet), 0)),
  }
}

export const enrichStudentData = (s, allStudents = []) => {
  if (!s) return null;

  // Flexible field mapping
  const attend = s.attend || s.attendance || (75 + ((s.id || 1) % 20));
  const internal = s.internal || (60 + ((s.id || 1) % 35));
  const assign = s.assign || s.activity || (65 + ((s.id || 1) % 25));
  const leet = s.leet ?? s.reward ?? 0;
  const score = Math.round(attend * 0.25 + internal * 0.35 + assign * 0.25 + Math.min(leet, 100) * 0.15);

  // ─── Ranks ─────────────────────────────────────────────────────────────
  const deptStudents = allStudents.filter(rs => rs.dept === s.dept);
  const sortedDept = [...deptStudents].sort((a, b) => (b.score || 0) - (a.score || 0));
  const deptRankNum = sortedDept.findIndex(rs => rs.id === s.id || rs.uid === s.uid) + 1 || (s.id % 5) + 1;
  const deptRank = s.deptRank || `${String(deptRankNum).padStart(2, '0')} / ${String(Math.max(deptStudents.length, 120)).padStart(2, '0')}`;

  const sortedOverall = [...allStudents].sort((a, b) => (b.score || 0) - (a.score || 0));
  const overallRankNum = sortedOverall.findIndex(rs => rs.id === s.id || rs.uid === s.uid) + 1 || (s.id % 15) + 1;
  const overallRank = s.overallRank || `${overallRankNum} / 1700`;

  // ─── Metrics ───────────────────────────────────────────────────────────
  const cgpa = s.cgpa || s.gpa || (6.5 + (score/100)*3.4).toFixed(2);
  const arrears = s.arrears ?? (score < 50 ? (score < 40 ? 2 : 1) : 0);
  
  const activityPts = s.activityPts || s.activity || Math.floor(assign * 15 + (score % 50));
  const rewardPts = s.rewardPts || s.reward || Math.floor(leet * 12 + (score % 40));

  // ─── Trend ─────────────────────────────────────────────────────────────
  const attendanceTrend = s.attendanceTrend || Array.from({ length: 8 }, (_, i) => {
    const base = attend;
    const vari = (Math.sin((s.id || 1) + i) * 5);
    return Math.min(100, Math.max(0, Math.round(base + vari)));
  });

  // ─── Risk & Recommendations ──────────────────────────────────────────
  const risk = s.risk?.level || s.risk || buildRisk(score);
  const riskReasons = {
    High: "Low internal marks and irregular attendance trend detected by AI.",
    Medium: "Marginal performance in technical assessments. Needs consistent practice.",
    Low: "Maintaining excellent academic standing and active participation."
  };
  const riskReason = s.riskReason || s.risk?.msg || riskReasons[risk] || "Consistent performance tracked.";

  // ─── PS Skills ─────────────────────────────────────────────────────────
  const psSkills = (s.skills || s.psSkills) ? {
    "C Programming": (s.skills?.c || s.psSkills?.["C Programming"] || Math.round(internal * 0.9)),
    "Python": (s.skills?.python || s.psSkills?.["Python"] || Math.round(assign * 0.8)),
    "Java": (s.skills?.java || s.psSkills?.["Java"] || Math.round(internal * 0.85)),
    "Aptitude": (s.skills?.aptitude || s.psSkills?.["Aptitude"] || Math.round(attend * 0.8)),
    "DSA": (s.skills?.dsa || s.psSkills?.["DSA"] || Math.round(internal * 0.75)),
    "Communication": (s.skills?.comm || s.psSkills?.["Communication"] || Math.round(leet * 0.9))
  } : {
    "C Programming": Math.min(100, Math.max(30, Math.round(internal * 0.9 + (score % 10)))),
    "Python": Math.min(100, Math.max(30, Math.round(assign * 0.8 + (score % 15)))),
    "Java": Math.min(100, Math.max(30, Math.round(internal * 0.85 + (score % 12)))),
    "Aptitude": Math.min(100, Math.max(30, Math.round(attend * 0.8 + (score % 20)))),
    "DSA": Math.min(100, Math.max(30, Math.round(internal * 0.75 + (score % 25)))),
    "Communication": Math.min(100, Math.max(30, Math.round(leet * 0.9 + (score % 10))))
  };

  return {
    ...s,
    score,
    attend,
    internal,
    assign,
    leet,
    risk,
    deptRank,
    overallRank,
    cgpa,
    arrears,
    activityPts,
    rewardPts,
    attendanceTrend,
    riskReason,
    psSkills
  };
};
