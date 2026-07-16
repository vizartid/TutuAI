'use client'

import Link from 'next/link'
import {
  Flame,
  Star,
  Trophy,
  Zap,
  CheckCircle2,
  Circle,
  ArrowRight,
  Sparkles,
  Target,
  Mic,
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ProgressRing } from '@/components/dashboard/progress-ring'
import { Stagger, StaggerItem } from '@/components/dashboard/fade-in'
import { AnimatedNumber } from '@/components/dashboard/animated-number'
import {
  currentStudent,
  dailyMissions,
  weeklyGoals,
  activityFeed,
  leaderboard,
} from '@/lib/mock-data'
import { cn } from '@/lib/utils'

function greeting() {
  const h = new Date().getHours()
  if (h < 11) return 'Selamat pagi'
  if (h < 15) return 'Selamat siang'
  if (h < 19) return 'Selamat sore'
  return 'Selamat malam'
}

export default function StudentDashboard() {
  const xpPct = Math.round((currentStudent.xp / currentStudent.xpToNext) * 100)
  const stats = [
    { label: 'Level', value: currentStudent.level, icon: Star, tone: 'brand' },
    { label: 'Total XP', value: currentStudent.xp, icon: Zap, tone: 'accent' },
    { label: 'Peringkat Kelas', value: currentStudent.rank, prefix: '#', icon: Trophy, tone: 'primary' },
    { label: 'Streak (hari)', value: currentStudent.streak, icon: Flame, tone: 'destructive' },
  ] as const

  return (
    <div className="mx-auto max-w-6xl">
      {/* Welcome */}
      <div className="mb-6 flex flex-col gap-4 rounded-2xl bg-gradient-to-br from-primary to-accent p-6 text-primary-foreground sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary-foreground/80">
            {greeting()}, {currentStudent.name.split(' ')[0]}!
          </p>
          <h1 className="mt-1 text-balance font-heading text-2xl font-extrabold tracking-tight">
            Ayo lanjutkan latihan speaking-mu hari ini
          </h1>
          <div className="mt-3 flex items-center gap-2">
            <div className="h-2 w-40 overflow-hidden rounded-full bg-primary-foreground/20">
              <div
                className="h-full rounded-full bg-brand transition-all duration-1000"
                style={{ width: `${xpPct}%` }}
              />
            </div>
            <span className="text-xs font-semibold">
              {currentStudent.xp}/{currentStudent.xpToNext} XP ke Level{' '}
              {currentStudent.level + 1}
            </span>
          </div>
        </div>
        <Button asChild variant="secondary" className="gap-2 shadow-sm">
          <Link href="/siswa/speaking">
            <Mic className="h-4 w-4" />
            Mulai Latihan
          </Link>
        </Button>
      </div>

      {/* Stat cards */}
      <Stagger className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <StaggerItem key={s.label}>
              <Card className="flex items-center gap-3 p-4">
                <span
                  className={cn(
                    'flex h-11 w-11 items-center justify-center rounded-xl',
                    s.tone === 'brand' && 'bg-brand/20 text-brand-foreground',
                    s.tone === 'accent' && 'bg-accent/10 text-accent',
                    s.tone === 'primary' && 'bg-primary/10 text-primary',
                    s.tone === 'destructive' && 'bg-destructive/10 text-destructive',
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-heading text-2xl font-extrabold text-foreground">
                    <AnimatedNumber value={s.value} prefix={'prefix' in s ? s.prefix : ''} />
                  </p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </Card>
            </StaggerItem>
          )
        })}
      </Stagger>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Daily missions */}
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                <h2 className="font-heading text-base font-bold text-foreground">
                  Misi Harian
                </h2>
              </div>
              <Badge variant="secondary" className="bg-success/15 text-success">
                {dailyMissions.filter((m) => m.done).length}/{dailyMissions.length} selesai
              </Badge>
            </div>
            <div className="space-y-2">
              {dailyMissions.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    'flex items-center gap-3 rounded-xl border p-3 transition-colors',
                    m.done
                      ? 'border-success/30 bg-success/5'
                      : 'border-border bg-secondary/40',
                  )}
                >
                  {m.done ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-success" />
                  ) : (
                    <Circle className="h-5 w-5 shrink-0 text-muted-foreground" />
                  )}
                  <span
                    className={cn(
                      'flex-1 text-sm font-medium',
                      m.done ? 'text-muted-foreground line-through' : 'text-foreground',
                    )}
                  >
                    {m.title}
                  </span>
                  <Badge className="bg-brand/20 text-brand-foreground">+{m.xp} XP</Badge>
                </div>
              ))}
            </div>
          </Card>

          {/* Recommended lesson (adaptive) */}
          <Card className="flex flex-col items-start gap-4 border-accent/30 bg-accent/5 p-5 sm:flex-row sm:items-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 text-accent">
              <Sparkles className="h-6 w-6" />
            </span>
            <div className="flex-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-accent">
                Rekomendasi Adaptif
              </p>
              <h3 className="mt-0.5 font-heading text-lg font-bold text-foreground">
                Latihan Grammar: Past Perfect Tense
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Berdasarkan analisis, grammar adalah area yang bisa kamu tingkatkan.
                Sesi ini disesuaikan dengan levelmu.
              </p>
            </div>
            <Button asChild className="gap-2">
              <Link href="/siswa/adaptive">
                Mulai <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </Card>

          {/* Recent activity */}
          <Card className="p-5">
            <h2 className="mb-4 font-heading text-base font-bold text-foreground">
              Aktivitas Terbaru
            </h2>
            <div className="space-y-4">
              {activityFeed.slice(0, 4).map((a, i) => (
                <div key={a.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                    {i < 3 && <span className="mt-1 w-px flex-1 bg-border" />}
                  </div>
                  <div className="-mt-1 pb-1">
                    <p className="text-sm text-foreground">
                      Kamu {a.action}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {a.detail} • {a.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Weekly goals rings */}
          <Card className="p-5">
            <h2 className="mb-4 font-heading text-base font-bold text-foreground">
              Target Mingguan
            </h2>
            <div className="flex flex-wrap items-center justify-around gap-4">
              {weeklyGoals.map((g) => (
                <div key={g.label} className="flex flex-col items-center gap-2">
                  <ProgressRing
                    value={Math.round((g.value / g.target) * 100)}
                    size={92}
                    stroke={9}
                    color={g.color}
                    label={`${g.value}/${g.target}`}
                  />
                  <span className="text-xs font-medium text-muted-foreground">
                    {g.label}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          {/* Mini leaderboard */}
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-heading text-base font-bold text-foreground">
                Top Kelas
              </h2>
              <Link
                href="/siswa/leaderboard"
                className="text-xs font-semibold text-primary hover:underline"
              >
                Lihat semua
              </Link>
            </div>
            <div className="space-y-2">
              {leaderboard.slice(0, 5).map((row) => {
                const isMe = row.student.name === currentStudent.name
                return (
                  <div
                    key={row.student.id}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-2 py-2',
                      isMe && 'bg-primary/10',
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold',
                        row.rank === 1
                          ? 'bg-brand text-brand-foreground'
                          : 'bg-secondary text-muted-foreground',
                      )}
                    >
                      {row.rank}
                    </span>
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-primary-foreground"
                      style={{ backgroundColor: row.student.avatarColor }}
                    >
                      {row.student.initials}
                    </span>
                    <span className="flex-1 truncate text-sm font-medium text-foreground">
                      {row.student.name}
                      {isMe && (
                        <span className="ml-1 text-xs text-primary">(kamu)</span>
                      )}
                    </span>
                    <span className="text-sm font-bold text-foreground">
                      {row.student.speakingScore}
                    </span>
                  </div>
                )
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
