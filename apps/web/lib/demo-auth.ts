/**
 * Demo mode fallback authentication.
 * Used when Supabase is paused/unreachable.
 * Credentials are stored in a client-side cookie so server layouts can read them.
 */

import type { Profile } from '@/lib/auth'

export interface DemoAccount {
  email: string
  password: string
  profile: Profile
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    email: 'demo.siswa@tuturai.id',
    password: 'demo123456',
    profile: {
      id: 'demo-student-001',
      role: 'student',
      full_name: 'Aisyah Putri',
      email: 'demo.siswa@tuturai.id',
      school: 'SMAN 1 Jakarta',
      class: 'XI IPA 2',
      nip: null,
      subject: null,
      xp: 4820,
      level: 12,
    },
  },
  {
    email: 'demo.guru@tuturai.id',
    password: 'demo123456',
    profile: {
      id: 'demo-teacher-001',
      role: 'teacher',
      full_name: 'Bpk. Hendra Wijaya',
      email: 'demo.guru@tuturai.id',
      school: 'SMAN 1 Jakarta',
      class: null,
      nip: '198501012010011001',
      subject: 'Bahasa Inggris',
      xp: 0,
      level: 1,
    },
  },
]

export const DEMO_SESSION_COOKIE = 'tuturai_demo_session'

/** Check credentials against demo accounts. Returns the profile if matched, null otherwise. */
export function matchDemoAccount(email: string, password: string): DemoAccount | null {
  return (
    DEMO_ACCOUNTS.find(
      (a) => a.email.toLowerCase() === email.toLowerCase() && a.password === password,
    ) ?? null
  )
}

/** Reads demo session from a cookie value string (e.g. from document.cookie or cookies()). */
export function parseDemoSession(cookieValue: string | undefined): Profile | null {
  if (!cookieValue) return null
  try {
    const parsed = JSON.parse(decodeURIComponent(cookieValue))
    // Validate it has the required shape
    if (parsed && typeof parsed.id === 'string' && typeof parsed.role === 'string') {
      return parsed as Profile
    }
  } catch {
    // ignore parse errors
  }
  return null
}
