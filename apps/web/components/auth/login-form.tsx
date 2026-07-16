'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { matchDemoAccount, DEMO_SESSION_COOKIE } from '@/lib/demo-auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2 } from 'lucide-react'

export function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  function translateError(msg: string): string {
    if (msg.includes('Invalid login') || msg.includes('invalid_credentials')) {
      return 'Email atau kata sandi salah. Silakan coba lagi.'
    }
    if (msg.includes('Email not confirmed')) {
      return 'Email belum dikonfirmasi. Cek kotak masuk kamu dan klik tautan verifikasi.'
    }
    if (msg.includes('rate') || msg.includes('Rate')) {
      return 'Terlalu banyak percobaan masuk. Tunggu beberapa menit lalu coba lagi.'
    }
    return msg
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // ── 1. Try real Supabase auth ────────────────────────────────────────
    try {
      const supabase = createClient()
      const { error: supabaseError } = await supabase.auth.signInWithPassword({ email, password })

      if (!supabaseError) {
        router.push('/dashboard')
        router.refresh()
        return
      }

      // Supabase returned a real auth error (wrong credentials, not confirmed, etc.)
      // Only fall through to demo if it was a network/fetch failure
      const isNetworkError =
        supabaseError.message.toLowerCase().includes('failed to fetch') ||
        supabaseError.message.toLowerCase().includes('network') ||
        supabaseError.message.toLowerCase().includes('fetch')

      if (!isNetworkError) {
        setError(translateError(supabaseError.message))
        setLoading(false)
        return
      }
    } catch {
      // Supabase completely unreachable — fall through to demo
    }

    // ── 2. Fallback: check demo credentials ───────────────────────────────
    const demo = matchDemoAccount(email, password)
    if (demo) {
      // Store demo profile in a cookie so server components can read it
      const value = encodeURIComponent(JSON.stringify(demo.profile))
      document.cookie = `${DEMO_SESSION_COOKIE}=${value}; path=/; max-age=86400; SameSite=Lax`
      router.push(demo.profile.role === 'teacher' ? '/guru' : '/siswa')
      router.refresh()
      return
    }

    // Demo credentials didn't match either
    setError('Tidak dapat terhubung ke server. Pastikan koneksi internet kamu dan coba lagi.')
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          required
          autoComplete="email"
          placeholder="nama@sekolah.id"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Kata Sandi</Label>
        <Input
          id="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      {error && (
        <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" className="h-11 w-full" disabled={loading}>
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Masuk
      </Button>
    </form>
  )
}
