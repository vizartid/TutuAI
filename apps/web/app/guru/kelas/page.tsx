'use client'

import { useState } from 'react'
import { Area, AreaChart } from 'recharts'
import { Plus, Users, TrendingUp, MoreVertical, Search } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ChartContainer, type ChartConfig } from '@/components/ui/chart'
import { PageHeader } from '@/components/dashboard/page-header'
import { FadeInStagger, FadeInItem } from '@/components/dashboard/fade-in'
import { classes, students } from '@/lib/mock-data'

export default function ClassesPage() {
  const [query, setQuery] = useState('')
  const filtered = classes.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Kelas Saya"
        description="Kelola kelas, pantau rata-rata skor, dan lihat daftar siswa."
      >
        <Button className="gap-2">
          <Plus className="h-4 w-4" /> Buat Kelas
        </Button>
      </PageHeader>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari kelas..."
          className="h-10 w-full rounded-lg border border-border bg-secondary/60 pl-9 pr-3 text-sm outline-none ring-ring placeholder:text-muted-foreground focus:ring-2"
        />
      </div>

      <FadeInStagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((c) => {
          const roster = students.filter((s) => s.className === c.name).slice(0, 4)
          return (
            <FadeInItem key={c.id}>
              <Card className="flex flex-col p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-heading text-lg font-bold text-foreground">
                      {c.name}
                    </h3>
                    <p className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Users className="h-3.5 w-3.5" /> {c.students} siswa
                    </p>
                  </div>
                  <Button variant="ghost" size="icon" aria-label="Opsi kelas">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>

                <div className="my-4 flex items-end justify-between">
                  <div>
                    <p className="font-heading text-3xl font-extrabold text-foreground">
                      {c.avgScore}
                    </p>
                    <p className="text-xs text-muted-foreground">skor rata-rata</p>
                  </div>
                  <Badge className="gap-1 bg-success/15 text-success">
                    <TrendingUp className="h-3 w-3" />
                    +{c.trend[c.trend.length - 1] - c.trend[0]}
                  </Badge>
                </div>

                <ClassSpark data={c.trend} />

                <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                  <div className="flex -space-x-2">
                    {roster.map((s) => (
                      <Avatar key={s.id} className="h-7 w-7 border-2 border-card">
                        <AvatarFallback
                          className="text-[10px] font-semibold text-white"
                          style={{ background: s.avatarColor }}
                        >
                          {s.initials}
                        </AvatarFallback>
                      </Avatar>
                    ))}
                    {c.students > roster.length && (
                      <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-card bg-secondary text-[10px] font-semibold text-muted-foreground">
                        +{c.students - roster.length}
                      </span>
                    )}
                  </div>
                  <Button variant="outline" size="sm">
                    Detail
                  </Button>
                </div>
              </Card>
            </FadeInItem>
          )
        })}
      </FadeInStagger>
    </div>
  )
}

function ClassSpark({ data }: { data: number[] }) {
  const config: ChartConfig = { v: { label: 'Skor', color: 'var(--chart-1)' } }
  const chartData = data.map((v, i) => ({ i, v }))
  return (
    <ChartContainer config={config} className="h-16 w-full">
      <AreaChart data={chartData} margin={{ top: 4, bottom: 4, left: 0, right: 0 }}>
        <defs>
          <linearGradient id="classSpark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-v)" stopOpacity={0.4} />
            <stop offset="95%" stopColor="var(--color-v)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <Area dataKey="v" type="monotone" stroke="var(--color-v)" fill="url(#classSpark)" strokeWidth={2} />
      </AreaChart>
    </ChartContainer>
  )
}
