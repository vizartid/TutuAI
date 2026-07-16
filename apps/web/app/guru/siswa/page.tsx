'use client'

import { useState, useMemo } from 'react'
import { Search, ArrowUpDown, Flame, Circle } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { PageHeader } from '@/components/dashboard/page-header'
import { FadeIn } from '@/components/dashboard/fade-in'
import { students, classes, type Student } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

type SortKey = 'name' | 'speakingScore' | 'level' | 'streak'

export default function StudentsPage() {
  const [query, setQuery] = useState('')
  const [classFilter, setClassFilter] = useState('all')
  const [sortKey, setSortKey] = useState<SortKey>('speakingScore')
  const [asc, setAsc] = useState(false)

  const rows = useMemo(() => {
    let r = students.filter((s) =>
      s.name.toLowerCase().includes(query.toLowerCase()),
    )
    if (classFilter !== 'all') r = r.filter((s) => s.className === classFilter)
    r = [...r].sort((a, b) => {
      const av = a[sortKey]
      const bv = b[sortKey]
      if (typeof av === 'string' && typeof bv === 'string') {
        return asc ? av.localeCompare(bv) : bv.localeCompare(av)
      }
      return asc ? (av as number) - (bv as number) : (bv as number) - (av as number)
    })
    return r
  }, [query, classFilter, sortKey, asc])

  function toggleSort(key: SortKey) {
    if (sortKey === key) setAsc((a) => !a)
    else {
      setSortKey(key)
      setAsc(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Daftar Siswa"
        description="Cari, filter, dan urutkan siswa berdasarkan performa speaking."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama siswa..."
            className="h-10 w-full rounded-lg border border-border bg-secondary/60 pl-9 pr-3 text-sm outline-none ring-ring placeholder:text-muted-foreground focus:ring-2"
          />
        </div>
        <Select value={classFilter} onValueChange={(v) => setClassFilter(v ?? 'all')}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Semua kelas" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua kelas</SelectItem>
            {classes.map((c) => (
              <SelectItem key={c.id} value={c.name}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <FadeIn>
        <Card className="overflow-hidden p-0">
          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3">
                    <SortBtn label="Siswa" onClick={() => toggleSort('name')} />
                  </th>
                  <th className="px-4 py-3">Kelas</th>
                  <th className="px-4 py-3">
                    <SortBtn label="Skor Speaking" onClick={() => toggleSort('speakingScore')} />
                  </th>
                  <th className="px-4 py-3">
                    <SortBtn label="Level" onClick={() => toggleSort('level')} />
                  </th>
                  <th className="px-4 py-3">
                    <SortBtn label="Streak" onClick={() => toggleSort('streak')} />
                  </th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => (
                  <tr
                    key={s.id}
                    className="border-b border-border last:border-0 transition-colors hover:bg-secondary/40"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarFallback
                            className="text-xs font-semibold text-white"
                            style={{ background: s.avatarColor }}
                          >
                            {s.initials}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-foreground">{s.name}</p>
                          <p className="text-xs text-muted-foreground">{s.lastActivity}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{s.className}</td>
                    <td className="px-4 py-3">
                      <ScoreCell score={s.speakingScore} />
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary">Lv {s.level}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1 font-medium text-foreground">
                        <Flame className="h-3.5 w-3.5 text-brand" />
                        {s.streak}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'flex items-center gap-1.5 text-xs font-medium',
                          s.online ? 'text-success' : 'text-muted-foreground',
                        )}
                      >
                        <Circle
                          className={cn(
                            'h-2 w-2 fill-current',
                            s.online ? 'text-success' : 'text-muted-foreground/50',
                          )}
                        />
                        {s.online ? 'Online' : 'Offline'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="divide-y divide-border md:hidden">
            {rows.map((s) => (
              <div key={s.id} className="flex items-center gap-3 p-4">
                <Avatar className="h-10 w-10">
                  <AvatarFallback
                    className="text-xs font-semibold text-white"
                    style={{ background: s.avatarColor }}
                  >
                    {s.initials}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-medium text-foreground">{s.name}</p>
                    <span className="font-heading text-lg font-bold text-foreground">
                      {s.speakingScore}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{s.className}</span>
                    <span>•</span>
                    <span>Lv {s.level}</span>
                    <span>•</span>
                    <span className="flex items-center gap-0.5">
                      <Flame className="h-3 w-3 text-brand" />
                      {s.streak}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </FadeIn>
    </div>
  )
}

function SortBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1 font-medium uppercase tracking-wide transition-colors hover:text-foreground"
    >
      {label}
      <ArrowUpDown className="h-3 w-3" />
    </button>
  )
}

function ScoreCell({ score }: { score: number }) {
  const tone =
    score >= 85 ? 'text-success' : score >= 75 ? 'text-foreground' : 'text-brand-foreground'
  return (
    <div className="flex items-center gap-2">
      <span className={cn('w-8 font-heading font-bold', tone)}>{score}</span>
      <Progress value={score} className="h-1.5 w-24" />
    </div>
  )
}
