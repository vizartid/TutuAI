'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { GraduationCap, Presentation, Loader2 } from 'lucide-react'

type Role = 'student' | 'teacher'

export function SignUpForm() {
  const router = useRouter()
  const [role, setRole] = useState<Role>('student')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [school, setSchool] = useState('')
  const [extra, setExtra] = useState('') // class for student, subject for teacher
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  function translateError(msg: string): string {
    if (msg.includes('rate') || msg.includes('Rate') || msg.includes('over_email_send_rate_limit')) {
      return 'Batas pengiriman email Supabase tercapai (maks 2/jam pada free tier). Tunggu sekitar 1 jam, atau atur Custom SMTP di Supabase Dashboard → Project Settings → Auth → SMTP Settings agar tidak ada batas.'
    }
    if (msg.includes('already registered') || msg.includes('already exists') || msg.includes('User already registered')) {
      return 'Email ini sudah terdaftar. Silakan masuk atau gunakan email lain.'
    }
    if (msg.includes('invalid') && msg.includes('email')) {
      return 'Format email tidak valid.'
    }
    if (msg.includes('Password') || msg.includes('password')) {
      return 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.'
    }
    return msg
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    if (password.length < 6) {
      setError('Kata sandi minimal 6 karakter.')
      setLoading(false)
      return
    }

    const supabase = createClient()
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo:
          process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
          `${window.location.origin}/auth/callback`,
        data: {
          role,
          full_name: fullName,
          school,
          class: role === 'student' ? extra : null,
          subject: role === 'teacher' ? extra : null,
        },
      },
    })

    if (error) {
      setError(translateError(error.message))
      setLoading(false)
      return
    }

    // If Supabase returned a session immediately (email confirmation disabled),
    // go straight to the dashboard instead of the "check email" page.
    if (data?.session) {
      router.push('/dashboard')
      router.refresh()
    } else {
      // Store email so the success page can offer a resend option.
      sessionStorage.setItem('pendingEmail', email)
      router.push('/auth/sign-up-success')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Role selector */}
      <div className="space-y-2">
        <Label>Saya seorang</Label>
        <div className="grid grid-cols-2 gap-3">
          <RoleCard
            active={role === 'student'}
            onClick={() => setRole('student')}
            icon={<GraduationCap className="h-5 w-5" />}
            label="Siswa"
          />
          <RoleCard
            active={role === 'teacher'}
            onClick={() => setRole('teacher')}
            icon={<Presentation className="h-5 w-5" />}
            label="Guru"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="fullName">Nama Lengkap</Label>
        <Input
          id="fullName"
          required
          placeholder={role === 'student' ? 'Budi Santoso' : 'Ibu Sari, S.Pd.'}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
      </div>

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

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="school">Asal Sekolah</Label>
          <Input
            id="school"
            required
            placeholder="SMAN 1 Jakarta"
            value={school}
            onChange={(e) => setSchool(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="extra">
            {role === 'student' ? 'Kelas' : 'Mata Pelajaran'}
          </Label>
          <Input
            id="extra"
            placeholder={role === 'student' ? 'XI IPA 2' : 'Bahasa Inggris'}
            value={extra}
            onChange={(e) => setExtra(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Kata Sandi</Label>
        <Input
          id="password"
          type="password"
          required
          autoComplete="new-password"
          placeholder="Minimal 6 karakter"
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
        Buat Akun
      </Button>
    </form>
  )
}

function RoleCard({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  label: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'flex items-center gap-3 rounded-xl border-2 px-4 py-3 text-left transition-all',
        active
          ? 'border-primary bg-primary/5'
          : 'border-border bg-card hover:border-primary/40',
      )}
    >
      <span
        className={cn(
          'flex h-9 w-9 items-center justify-center rounded-lg',
          active ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground',
        )}
      >
        {icon}
      </span>
      <span
        className={cn(
          'text-sm font-semibold',
          active ? 'text-foreground' : 'text-muted-foreground',
        )}
      >
        {label}
      </span>
    </button>
  )
}
