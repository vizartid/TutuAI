// Centralized mock data for the TuturAI dashboards.
// All data is realistic Indonesian SMA/SMK student dummy data.

export type SkillKey =
  | 'pronunciation'
  | 'grammar'
  | 'vocabulary'
  | 'fluency'
  | 'confidence'
  | 'intonation'

export const SKILL_LABELS: Record<SkillKey, string> = {
  pronunciation: 'Pronunciation',
  grammar: 'Grammar',
  vocabulary: 'Vocabulary',
  fluency: 'Fluency',
  confidence: 'Confidence',
  intonation: 'Intonation',
}

export type Scores = Record<SkillKey, number>

export interface Student {
  id: string
  name: string
  avatarColor: string
  initials: string
  className: string
  level: number
  xp: number
  streak: number
  speakingScore: number
  confidence: number
  scores: Scores
  lastActivity: string
  online: boolean
}

function avg(s: Scores) {
  const v = Object.values(s)
  return Math.round(v.reduce((a, b) => a + b, 0) / v.length)
}

const rawStudents: Omit<Student, 'speakingScore'>[] = [
  {
    id: 's1',
    name: 'Aisyah Putri',
    initials: 'AP',
    avatarColor: 'var(--chart-1)',
    className: 'XI IPA 1',
    level: 12,
    xp: 4820,
    streak: 23,
    confidence: 88,
    scores: { pronunciation: 86, grammar: 82, vocabulary: 90, fluency: 84, confidence: 88, intonation: 80 },
    lastActivity: '5 menit lalu',
    online: true,
  },
  {
    id: 's2',
    name: 'Budi Santoso',
    initials: 'BS',
    avatarColor: 'var(--chart-2)',
    className: 'XI IPA 1',
    level: 10,
    xp: 3960,
    streak: 12,
    confidence: 74,
    scores: { pronunciation: 78, grammar: 72, vocabulary: 76, fluency: 70, confidence: 74, intonation: 72 },
    lastActivity: '20 menit lalu',
    online: true,
  },
  {
    id: 's3',
    name: 'Citra Dewi',
    initials: 'CD',
    avatarColor: 'var(--chart-3)',
    className: 'XI IPA 2',
    level: 14,
    xp: 5640,
    streak: 41,
    confidence: 92,
    scores: { pronunciation: 92, grammar: 88, vocabulary: 94, fluency: 90, confidence: 92, intonation: 89 },
    lastActivity: '2 menit lalu',
    online: true,
  },
  {
    id: 's4',
    name: 'Dimas Pratama',
    initials: 'DP',
    avatarColor: 'var(--chart-4)',
    className: 'XI IPA 2',
    level: 8,
    xp: 2980,
    streak: 5,
    confidence: 61,
    scores: { pronunciation: 64, grammar: 58, vocabulary: 66, fluency: 60, confidence: 61, intonation: 62 },
    lastActivity: '3 jam lalu',
    online: false,
  },
  {
    id: 's5',
    name: 'Eka Lestari',
    initials: 'EL',
    avatarColor: 'var(--chart-5)',
    className: 'XI IPS 1',
    level: 11,
    xp: 4310,
    streak: 18,
    confidence: 80,
    scores: { pronunciation: 82, grammar: 78, vocabulary: 80, fluency: 79, confidence: 80, intonation: 77 },
    lastActivity: '1 jam lalu',
    online: false,
  },
  {
    id: 's6',
    name: 'Fajar Nugroho',
    initials: 'FN',
    avatarColor: 'var(--chart-6)',
    className: 'XI IPS 1',
    level: 9,
    xp: 3420,
    streak: 8,
    confidence: 68,
    scores: { pronunciation: 70, grammar: 66, vocabulary: 72, fluency: 68, confidence: 68, intonation: 67 },
    lastActivity: '4 jam lalu',
    online: false,
  },
  {
    id: 's7',
    name: 'Gita Ananda',
    initials: 'GA',
    avatarColor: 'var(--chart-1)',
    className: 'XI IPA 1',
    level: 13,
    xp: 5120,
    streak: 30,
    confidence: 90,
    scores: { pronunciation: 88, grammar: 86, vocabulary: 89, fluency: 87, confidence: 90, intonation: 85 },
    lastActivity: '12 menit lalu',
    online: true,
  },
  {
    id: 's8',
    name: 'Hadi Kurniawan',
    initials: 'HK',
    avatarColor: 'var(--chart-2)',
    className: 'XI IPS 2',
    level: 7,
    xp: 2540,
    streak: 3,
    confidence: 55,
    scores: { pronunciation: 58, grammar: 54, vocabulary: 60, fluency: 52, confidence: 55, intonation: 56 },
    lastActivity: '1 hari lalu',
    online: false,
  },
]

export const students: Student[] = rawStudents
  .map((s) => ({ ...s, speakingScore: avg(s.scores) }))
  .sort((a, b) => b.speakingScore - a.speakingScore)

// Class average across all skills
export const classAverageScores: Scores = (() => {
  const keys = Object.keys(SKILL_LABELS) as SkillKey[]
  const acc = {} as Scores
  for (const k of keys) {
    acc[k] = Math.round(
      students.reduce((sum, s) => sum + s.scores[k], 0) / students.length,
    )
  }
  return acc
})()

export const TARGET_SCORES: Scores = {
  pronunciation: 85,
  grammar: 85,
  vocabulary: 85,
  fluency: 85,
  confidence: 85,
  intonation: 85,
}

// Radar chart data: class avg vs target
export const radarData = (Object.keys(SKILL_LABELS) as SkillKey[]).map((k) => ({
  skill: SKILL_LABELS[k],
  kelas: classAverageScores[k],
  target: TARGET_SCORES[k],
}))

// 12-week speaking score trend
export const weeklyTrend = Array.from({ length: 12 }, (_, i) => {
  const week = i + 1
  const base = 62 + i * 1.8
  return {
    week: `M${week}`,
    kelas: Math.round(base + Math.sin(i) * 2),
    terbaik: Math.round(base + 12 + Math.cos(i) * 1.5),
  }
})

// Top 5 frequent errors
export const frequentErrors = [
  { jenis: 'Pelafalan', siswa: 34, kelas: 28 },
  { jenis: 'Grammar', siswa: 29, kelas: 31 },
  { jenis: 'Hesitasi', siswa: 24, kelas: 22 },
  { jenis: 'Kosakata', siswa: 19, kelas: 17 },
  { jenis: 'Intonasi', siswa: 14, kelas: 12 },
]

// Fluency distribution pie
export const fluencyDistribution = [
  { kategori: 'Lancar', value: 32, fill: 'var(--chart-4)' },
  { kategori: 'Sedang', value: 41, fill: 'var(--chart-1)' },
  { kategori: 'Ragu-ragu', value: 19, fill: 'var(--chart-3)' },
  { kategori: 'Jeda Hening', value: 8, fill: 'var(--chart-5)' },
]

export interface ClassInfo {
  id: string
  name: string
  students: number
  avgScore: number
  trend: number[]
}

export const classes: ClassInfo[] = [
  { id: 'c1', name: 'XI IPA 1', students: 32, avgScore: 84, trend: [70, 72, 75, 78, 80, 82, 84] },
  { id: 'c2', name: 'XI IPA 2', students: 30, avgScore: 79, trend: [68, 70, 71, 74, 76, 77, 79] },
  { id: 'c3', name: 'XI IPS 1', students: 34, avgScore: 74, trend: [62, 64, 67, 69, 71, 73, 74] },
  { id: 'c4', name: 'XI IPS 2', students: 31, avgScore: 68, trend: [58, 60, 61, 63, 65, 66, 68] },
]

export interface ActivityItem {
  id: string
  student: string
  initials: string
  color: string
  action: string
  detail: string
  time: string
}

export const activityFeed: ActivityItem[] = [
  { id: 'a1', student: 'Citra Dewi', initials: 'CD', color: 'var(--chart-3)', action: 'menyelesaikan Speaking Practice', detail: 'Topik: Technology • Skor 94', time: '2 menit lalu' },
  { id: 'a2', student: 'Aisyah Putri', initials: 'AP', color: 'var(--chart-1)', action: 'membuka kunci pencapaian', detail: 'Streak Master 20 Hari', time: '5 menit lalu' },
  { id: 'a3', student: 'Gita Ananda', initials: 'GA', color: 'var(--chart-1)', action: 'menyelesaikan Quiz', detail: 'Listening Quiz • 9/10 benar', time: '12 menit lalu' },
  { id: 'a4', student: 'Budi Santoso', initials: 'BS', color: 'var(--chart-2)', action: 'latihan Pronunciation Lab', detail: 'Kata: "thoroughly" • Akurasi 78%', time: '20 menit lalu' },
  { id: 'a5', student: 'Eka Lestari', initials: 'EL', color: 'var(--chart-5)', action: 'menyelesaikan AI Conversation', detail: 'Skenario: Job Interview', time: '1 jam lalu' },
]

export interface DeviceInfo {
  id: string
  code: string
  student: string
  battery: number
  firmware: string
  lastSync: string
  status: 'online' | 'offline' | 'busy'
  signal: number
}

export const devices: DeviceInfo[] = [
  { id: 'd1', code: 'TTR-A1F3', student: 'Aisyah Putri', battery: 87, firmware: 'v2.4.1', lastSync: '2 menit lalu', status: 'online', signal: 92 },
  { id: 'd2', code: 'TTR-B2C8', student: 'Budi Santoso', battery: 64, firmware: 'v2.4.1', lastSync: '20 menit lalu', status: 'online', signal: 78 },
  { id: 'd3', code: 'TTR-C9D1', student: 'Citra Dewi', battery: 41, firmware: 'v2.4.0', lastSync: 'sedang sinkron', status: 'busy', signal: 85 },
  { id: 'd4', code: 'TTR-D4E7', student: 'Dimas Pratama', battery: 12, firmware: 'v2.3.9', lastSync: '3 jam lalu', status: 'offline', signal: 0 },
  { id: 'd5', code: 'TTR-E5F2', student: 'Eka Lestari', battery: 73, firmware: 'v2.4.1', lastSync: '1 jam lalu', status: 'offline', signal: 0 },
]

// Leaderboard rows with rank change
export interface LeaderRow {
  rank: number
  change: number
  student: Student
}

export const leaderboard: LeaderRow[] = students.map((s, i) => ({
  rank: i + 1,
  change: [0, 2, -1, 1, 0, -2, 3, -1][i] ?? 0,
  student: s,
}))

// ---------- Student-facing data (current logged-in student) ----------

export const currentStudent = {
  name: 'Aisyah Putri',
  className: 'XI IPA 1',
  level: 12,
  xp: 4820,
  xpToNext: 5200,
  rank: 1,
  streak: 23,
  scores: students[0].scores,
}

export const dailyMissions = [
  { id: 'm1', title: 'Selesaikan 1 Speaking Practice', xp: 50, done: true },
  { id: 'm2', title: 'Pelajari 5 kosakata baru', xp: 30, done: true },
  { id: 'm3', title: 'Kerjakan 1 Quiz harian', xp: 40, done: false },
]

export const weeklyGoals = [
  { label: 'Speaking', value: 4, target: 5, color: 'var(--chart-1)' },
  { label: 'Vocabulary', value: 28, target: 30, color: 'var(--chart-2)' },
  { label: 'Listening', value: 3, target: 4, color: 'var(--chart-4)' },
]

export const speakingTopics = [
  { id: 't1', title: 'Daily Conversation', level: 'Pemula', icon: 'MessageCircle' },
  { id: 't2', title: 'School Life', level: 'Pemula', icon: 'School' },
  { id: 't3', title: 'Technology', level: 'Menengah', icon: 'Cpu' },
  { id: 't4', title: 'Business', level: 'Lanjutan', icon: 'Briefcase' },
  { id: 't5', title: 'Travel', level: 'Menengah', icon: 'Plane' },
  { id: 't6', title: 'Culture', level: 'Menengah', icon: 'Globe' },
  { id: 't7', title: 'Environment', level: 'Lanjutan', icon: 'Leaf' },
  { id: 't8', title: 'Science', level: 'Lanjutan', icon: 'FlaskConical' },
]

export const personalTrend = Array.from({ length: 8 }, (_, i) => ({
  week: `M${i + 1}`,
  skor: Math.round(72 + i * 2 + Math.sin(i) * 1.5),
}))

export const timePerCategory = [
  { kategori: 'Speaking', menit: 320, fill: 'var(--chart-1)' },
  { kategori: 'Vocabulary', menit: 180, fill: 'var(--chart-2)' },
  { kategori: 'Listening', menit: 140, fill: 'var(--chart-4)' },
  { kategori: 'Quiz', menit: 95, fill: 'var(--chart-3)' },
]

export interface Achievement {
  id: string
  title: string
  desc: string
  category: string
  icon: string
  unlocked: boolean
  progress?: number
}

export const achievements: Achievement[] = [
  { id: 'ac1', title: 'Langkah Pertama', desc: 'Selesaikan latihan speaking pertama', category: 'Speaking', icon: 'Footprints', unlocked: true },
  { id: 'ac2', title: 'Streak Master', desc: 'Pertahankan streak 20 hari', category: 'Streak', icon: 'Flame', unlocked: true },
  { id: 'ac3', title: 'Kutu Buku', desc: 'Kuasai 100 kosakata', category: 'Vocabulary', icon: 'BookOpen', unlocked: true },
  { id: 'ac4', title: 'Pendengar Ulung', desc: 'Selesaikan 25 sesi listening', category: 'Listening', icon: 'Headphones', unlocked: false, progress: 72 },
  { id: 'ac5', title: 'Orator Hebat', desc: 'Raih skor speaking 90+', category: 'Speaking', icon: 'Mic', unlocked: false, progress: 95 },
  { id: 'ac6', title: 'Sang Juara', desc: 'Capai peringkat 1 di kelas', category: 'Social', icon: 'Trophy', unlocked: true },
  { id: 'ac7', title: 'Tak Terbendung', desc: 'Streak 50 hari berturut-turut', category: 'Streak', icon: 'Zap', unlocked: false, progress: 46 },
  { id: 'ac8', title: 'Polyglot Muda', desc: 'Kuasai 500 kosakata', category: 'Vocabulary', icon: 'Languages', unlocked: false, progress: 38 },
]

// GitHub-style activity heatmap (last 12 weeks x 7 days)
export const activityHeatmap = Array.from({ length: 12 }, (_, w) =>
  Array.from({ length: 7 }, (_, d) => {
    const seed = (w * 7 + d) * 13
    return (seed % 5) as 0 | 1 | 2 | 3 | 4
  }),
)

export const vocabularyWords = [
  { word: 'thorough', meaning: 'menyeluruh', mastery: 90 },
  { word: 'eloquent', meaning: 'fasih', mastery: 65 },
  { word: 'resilient', meaning: 'tangguh', mastery: 80 },
  { word: 'ambiguous', meaning: 'ambigu', mastery: 45 },
  { word: 'pragmatic', meaning: 'pragmatis', mastery: 70 },
  { word: 'inevitable', meaning: 'tak terhindarkan', mastery: 55 },
]
