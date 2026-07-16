import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { DEMO_SESSION_COOKIE, parseDemoSession } from '@/lib/demo-auth'

export interface Profile {
  id: string
  role: 'student' | 'teacher'
  full_name: string | null
  email: string | null
  school: string | null
  class: string | null
  nip: string | null
  subject: string | null
  xp: number
  level: number
}

export async function getSessionProfile() {
  // ── 1. Try real Supabase auth first ──────────────────────────────────────
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (!authError && user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      return { user, profile: profile as Profile | null, isDemo: false }
    }
  } catch {
    // Supabase unreachable — fall through to demo check
  }

  // ── 2. Fallback: check demo session cookie ───────────────────────────────
  const cookieStore = await cookies()
  const demoCookie = cookieStore.get(DEMO_SESSION_COOKIE)
  const demoProfile = parseDemoSession(demoCookie?.value)

  if (demoProfile) {
    // Provide a minimal user-like object so layouts don't need to change
    const demoUser = {
      id: demoProfile.id,
      email: demoProfile.email ?? '',
      user_metadata: { role: demoProfile.role, full_name: demoProfile.full_name },
      app_metadata: {},
      aud: 'authenticated',
      created_at: '',
    }
    return { user: demoUser as unknown as import('@supabase/supabase-js').User, profile: demoProfile, isDemo: true }
  }

  return { user: null, profile: null as Profile | null, isDemo: false }
}

export function initialsOf(name: string | null | undefined, fallback = 'TT') {
  if (!name) return fallback
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}
