'use client'

import { useState } from 'react'
import { Trophy, Crown, Minus, ArrowUp, ArrowDown, Flame } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/page-header'
import { FadeIn } from '@/components/dashboard/fade-in'
import { Card } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { leaderboard } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

const TABS = [
  { id: 'kelas', label: 'Kelas' },
  { id: 'sekolah', label: 'Sekolah' },
  { id: 'mingguan', label: 'Mingguan' },
]

const PODIUM_STYLES = [
  { ring: 'ring-amber-400', bg: 'bg-amber-400/15', text: 'text-amber-500', h: 'h-28' },
  { ring: 'ring-slate-300', bg: 'bg-slate-300/15', text: 'text-slate-400', h: 'h-20' },
  { ring: 'ring-orange-400', bg: 'bg-orange-400/15', text: 'text-orange-500', h: 'h-16' },
]

export default function LeaderboardPage() {
  const [tab, setTab] = useState('kelas')
  const top3 = leaderboard.slice(0, 3)
  const rest = leaderboard.slice(3)
  const podiumOrder = [top3[1], top3[0], top3[2]] // 2nd, 1st, 3rd

  return (
    <div className="space-y-8">
      <PageHeader
        title="Leaderboard"
        description="Bersaing secara sehat dengan teman sekelasmu dan raih peringkat tertinggi."
      />

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
              tab === t.id
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:text-foreground',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Podium */}
      <FadeIn>
        <Card className="border-border bg-gradient-to-b from-primary/5 to-transparent p-6">
          <div className="flex items-end justify-center gap-3 sm:gap-6">
            {podiumOrder.map((row, idx) => {
              const realRank = row.rank - 1
              const style = PODIUM_STYLES[realRank]
              return (
                <div key={row.student.id} className="flex flex-1 flex-col items-center sm:max-w-[160px]">
                  {realRank === 0 && (
                    <Crown className="mb-1 h-6 w-6 text-amber-400" />
                  )}
                  <Avatar className={cn('mb-2 h-14 w-14 ring-2 sm:h-16 sm:w-16', style.ring)}>
                    <AvatarFallback
                      className="text-base font-bold"
                      style={{ background: `color-mix(in oklch, ${row.student.avatarColor} 20%, transparent)`, color: row.student.avatarColor }}
                    >
                      {row.student.initials}
                    </AvatarFallback>
                  </Avatar>
                  <p className="text-center text-xs font-semibold text-foreground sm:text-sm">
                    {row.student.name}
                  </p>
                  <p className="text-xs text-muted-foreground">{row.student.speakingScore} pts</p>
                  <div
                    className={cn(
                      'mt-3 flex w-full items-start justify-center rounded-t-lg pt-2 font-heading text-2xl font-extrabold',
                      style.bg,
                      style.text,
                      style.h,
                    )}
                  >
                    {row.rank}
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      </FadeIn>

      {/* Rest of leaderboard */}
      <FadeIn>
        <Card className="divide-y divide-border border-border">
          {rest.map((row) => {
            const isMe = row.student.name === 'Aisyah Putri'
            return (
              <div
                key={row.student.id}
                className={cn(
                  'flex items-center gap-4 px-4 py-3 sm:px-6',
                  isMe && 'bg-primary/5',
                )}
              >
                <span className="w-6 text-center font-mono text-sm font-bold text-muted-foreground">
                  {row.rank}
                </span>
                <ChangeBadge change={row.change} />
                <Avatar className="h-10 w-10">
                  <AvatarFallback
                    className="text-sm font-semibold"
                    style={{ background: `color-mix(in oklch, ${row.student.avatarColor} 18%, transparent)`, color: row.student.avatarColor }}
                  >
                    {row.student.initials}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {row.student.name}
                    {isMe && <span className="ml-2 text-xs font-normal text-primary">(Kamu)</span>}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{row.student.className}</p>
                </div>
                <div className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
                  <Flame className="h-3.5 w-3.5 text-brand" /> {row.student.streak}
                </div>
                <span className="font-mono text-sm font-bold tabular-nums text-foreground">
                  {row.student.speakingScore}
                </span>
              </div>
            )
          })}
        </Card>
      </FadeIn>
    </div>
  )
}

function ChangeBadge({ change }: { change: number }) {
  if (change === 0)
    return (
      <span className="flex w-8 items-center justify-center text-muted-foreground/50">
        <Minus className="h-3.5 w-3.5" />
      </span>
    )
  const up = change > 0
  return (
    <span
      className={cn(
        'flex w-8 items-center justify-center gap-0.5 text-xs font-semibold',
        up ? 'text-success' : 'text-destructive',
      )}
    >
      {up ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
      {Math.abs(change)}
    </span>
  )
}
