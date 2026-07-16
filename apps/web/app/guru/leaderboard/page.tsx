'use client'

import { useState } from 'react'
import { Trophy, Medal, Minus, ArrowUp, ArrowDown, Crown } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/dashboard/page-header'
import { FadeIn, FadeInStagger, FadeInItem } from '@/components/dashboard/fade-in'
import { leaderboard, classes } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

const PODIUM_STYLES = [
  { ring: 'ring-[var(--chart-4)]', bg: 'bg-[var(--chart-4)]/10', order: 'order-2', scale: 'lg:scale-110', icon: Crown },
  { ring: 'ring-muted-foreground/30', bg: 'bg-muted', order: 'order-1', scale: '', icon: Medal },
  { ring: 'ring-[var(--chart-5)]', bg: 'bg-[var(--chart-5)]/10', order: 'order-3', scale: '', icon: Medal },
]

function ChangeBadge({ change }: { change: number }) {
  if (change === 0)
    return (
      <span className="inline-flex items-center gap-0.5 text-xs text-muted-foreground">
        <Minus className="h-3 w-3" />
      </span>
    )
  const up = change > 0
  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 text-xs font-medium',
        up ? 'text-[var(--chart-3)]' : 'text-destructive',
      )}
    >
      {up ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
      {Math.abs(change)}
    </span>
  )
}

export default function TeacherLeaderboardPage() {
  const [filter, setFilter] = useState('all')
  const filtered =
    filter === 'all'
      ? leaderboard
      : leaderboard.filter((r) => r.student.className === filter)

  const podium = filtered.slice(0, 3)
  const rest = filtered.slice(3)

  return (
    <div className="space-y-8">
      <PageHeader
        title="Papan Peringkat"
        description="Pemeringkatan siswa berdasarkan skor speaking dan XP. Dorong kompetisi yang sehat."
      />

      <div className="flex flex-wrap gap-2">
        <Button
          variant={filter === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('all')}
        >
          Semua Kelas
        </Button>
        {classes.map((c) => (
          <Button
            key={c.id}
            variant={filter === c.name ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter(c.name)}
          >
            {c.name}
          </Button>
        ))}
      </div>

      {/* Podium */}
      <FadeIn>
        <div className="flex items-end justify-center gap-3 sm:gap-6">
          {podium.map((row, i) => {
            const style = PODIUM_STYLES[i]
            const Icon = style.icon
            return (
              <div
                key={row.student.id}
                className={cn('flex flex-1 flex-col items-center', style.order, style.scale)}
              >
                <div className="relative">
                  <Avatar className={cn('h-16 w-16 ring-4 sm:h-20 sm:w-20', style.ring)}>
                    <AvatarFallback
                      className="text-lg font-bold text-white"
                      style={{ backgroundColor: row.student.avatarColor }}
                    >
                      {row.student.initials}
                    </AvatarFallback>
                  </Avatar>
                  <span
                    className={cn(
                      'absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full text-white',
                      i === 0 ? 'bg-[var(--chart-4)]' : i === 1 ? 'bg-muted-foreground' : 'bg-[var(--chart-5)]',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-3 text-center text-sm font-semibold text-foreground">
                  {row.student.name}
                </p>
                <p className="text-xs text-muted-foreground">{row.student.className}</p>
                <Card
                  className={cn(
                    'mt-3 flex w-full flex-col items-center rounded-xl border-0 p-4',
                    style.bg,
                  )}
                >
                  <span className="font-heading text-2xl font-bold text-foreground">
                    {row.student.speakingScore}
                  </span>
                  <span className="text-xs text-muted-foreground">Skor Speaking</span>
                </Card>
              </div>
            )
          })}
        </div>
      </FadeIn>

      {/* Full table */}
      <FadeInStagger className="space-y-2">
        {rest.map((row) => (
          <FadeInItem key={row.student.id}>
            <Card className="flex items-center gap-4 p-3 transition-colors hover:bg-muted/40 sm:p-4">
              <span className="w-8 text-center font-heading text-lg font-bold text-muted-foreground">
                {row.rank}
              </span>
              <Avatar className="h-11 w-11">
                <AvatarFallback
                  className="font-semibold text-white"
                  style={{ backgroundColor: row.student.avatarColor }}
                >
                  {row.student.initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {row.student.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {row.student.className} • Lv {row.student.level}
                </p>
              </div>
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-foreground">
                  {row.student.xp.toLocaleString('id-ID')}
                </p>
                <p className="text-xs text-muted-foreground">XP</p>
              </div>
              <div className="flex w-16 flex-col items-end">
                <span className="font-heading text-lg font-bold text-primary">
                  {row.student.speakingScore}
                </span>
                <ChangeBadge change={row.change} />
              </div>
            </Card>
          </FadeInItem>
        ))}
      </FadeInStagger>

      {filtered.length === 0 && (
        <Card className="flex flex-col items-center justify-center gap-2 p-12 text-center">
          <Trophy className="h-10 w-10 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">
            Belum ada siswa di kelas ini.
          </p>
        </Card>
      )}
    </div>
  )
}
