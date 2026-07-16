'use client'

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Users,
  GraduationCap,
  Activity,
  Target,
  ArrowUpRight,
} from 'lucide-react'
import Link from 'next/link'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { Card } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/dashboard/page-header'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { SkillRadar } from '@/components/dashboard/skill-radar'
import { FadeIn, FadeInStagger, FadeInItem } from '@/components/dashboard/fade-in'
import {
  classAverageScores,
  TARGET_SCORES,
  weeklyTrend,
  frequentErrors,
  fluencyDistribution,
  classes,
  activityFeed,
  students,
} from '@/lib/mock-data'

const trendConfig: ChartConfig = {
  kelas: { label: 'Rata-rata Kelas', color: 'var(--chart-1)' },
  terbaik: { label: 'Kelas Terbaik', color: 'var(--chart-2)' },
}

const errorConfig: ChartConfig = {
  siswa: { label: 'Kelas Ini', color: 'var(--chart-1)' },
  kelas: { label: 'Rata Sekolah', color: 'var(--chart-3)' },
}

const fluencyConfig: ChartConfig = {
  value: { label: 'Siswa' },
  Lancar: { label: 'Lancar', color: 'var(--chart-4)' },
  Sedang: { label: 'Sedang', color: 'var(--chart-1)' },
  'Ragu-ragu': { label: 'Ragu-ragu', color: 'var(--chart-3)' },
  'Jeda Hening': { label: 'Jeda Hening', color: 'var(--chart-5)' },
}

export default function TeacherHome() {
  const onlineCount = students.filter((s) => s.online).length
  const classAvg = Math.round(
    students.reduce((sum, s) => sum + s.speakingScore, 0) / students.length,
  )

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Dashboard Guru"
        description="Pantau performa kelas, analisis kemampuan speaking, dan kelola siswa dalam satu tempat."
      />

      {/* KPI row */}
      <FadeInStagger className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <FadeInItem>
          <KpiCard label="Total Siswa" value={students.length} icon={Users} tone="primary" delta={5} />
        </FadeInItem>
        <FadeInItem>
          <KpiCard label="Kelas Aktif" value={classes.length} icon={GraduationCap} tone="accent" delta={0} />
        </FadeInItem>
        <FadeInItem>
          <KpiCard label="Siswa Online" value={onlineCount} icon={Activity} tone="success" delta={12} />
        </FadeInItem>
        <FadeInItem>
          <KpiCard label="Skor Rata-rata" value={classAvg} icon={Target} tone="brand" delta={6} />
        </FadeInItem>
      </FadeInStagger>

      {/* Trend + Radar */}
      <div className="grid gap-6 lg:grid-cols-3">
        <FadeIn className="lg:col-span-2">
          <ChartCard
            title="Tren Skor Speaking (12 Minggu)"
            description="Perkembangan rata-rata kelas vs kelas terbaik"
          >
            <ChartContainer config={trendConfig} className="aspect-[16/7] w-full">
              <AreaChart data={weeklyTrend} margin={{ left: -12, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="fillKelas" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-kelas)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="var(--color-kelas)" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="fillTerbaik" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-terbaik)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--color-terbaik)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
                <YAxis domain={[50, 95]} tickLine={false} axisLine={false} fontSize={12} width={32} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Area dataKey="terbaik" type="monotone" stroke="var(--color-terbaik)" fill="url(#fillTerbaik)" strokeWidth={2} />
                <Area dataKey="kelas" type="monotone" stroke="var(--color-kelas)" fill="url(#fillKelas)" strokeWidth={2} />
              </AreaChart>
            </ChartContainer>
          </ChartCard>
        </FadeIn>

        <FadeIn>
          <ChartCard
            title="Peta Kemampuan Kelas"
            description="Rata-rata kelas vs target"
          >
            <SkillRadar
              scores={classAverageScores}
              compare={TARGET_SCORES}
              primaryLabel="Kelas"
              compareLabel="Target"
            />
          </ChartCard>
        </FadeIn>
      </div>

      {/* Errors + Fluency */}
      <div className="grid gap-6 lg:grid-cols-3">
        <FadeIn className="lg:col-span-2">
          <ChartCard
            title="Kesalahan Paling Sering"
            description="Frekuensi tipe kesalahan saat speaking"
          >
            <ChartContainer config={errorConfig} className="aspect-[16/7] w-full">
              <BarChart data={frequentErrors} margin={{ left: -12, right: 8, top: 8 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="jenis" tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} width={32} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="siswa" fill="var(--color-siswa)" radius={[5, 5, 0, 0]} />
                <Bar dataKey="kelas" fill="var(--color-kelas)" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </ChartCard>
        </FadeIn>

        <FadeIn>
          <ChartCard
            title="Distribusi Kelancaran"
            description="Sebaran tingkat fluency siswa"
          >
            <ChartContainer config={fluencyConfig} className="mx-auto aspect-square max-h-[240px]">
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent nameKey="kategori" hideLabel />} />
                <Pie data={fluencyDistribution} dataKey="value" nameKey="kategori" innerRadius={52} strokeWidth={4}>
                  {fluencyDistribution.map((entry) => (
                    <Cell key={entry.kategori} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {fluencyDistribution.map((f) => (
                <div key={f.kategori} className="flex items-center gap-2 text-xs">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: f.fill }} />
                  <span className="text-muted-foreground">{f.kategori}</span>
                  <span className="ml-auto font-semibold text-foreground">{f.value}%</span>
                </div>
              ))}
            </div>
          </ChartCard>
        </FadeIn>
      </div>

      {/* Class overview + Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        <FadeIn className="lg:col-span-2">
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-heading text-base font-bold text-foreground">
                Ringkasan Kelas
              </h3>
              <Link
                href="/guru/kelas"
                className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                Kelola kelas <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {classes.map((c) => (
                <Link
                  key={c.id}
                  href="/guru/kelas"
                  className="group rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-secondary/40"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-foreground">{c.name}</p>
                    <Badge variant="secondary" className="text-xs">
                      {c.students} siswa
                    </Badge>
                  </div>
                  <div className="mt-3 flex items-end justify-between">
                    <div>
                      <p className="font-heading text-2xl font-extrabold text-foreground">
                        {c.avgScore}
                      </p>
                      <p className="text-xs text-muted-foreground">skor rata-rata</p>
                    </div>
                    <MiniTrend data={c.trend} />
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        </FadeIn>

        <FadeIn>
          <Card className="p-5">
            <h3 className="mb-4 font-heading text-base font-bold text-foreground">
              Aktivitas Terbaru
            </h3>
            <div className="space-y-4">
              {activityFeed.map((a) => (
                <div key={a.id} className="flex gap-3">
                  <Avatar className="h-9 w-9 shrink-0">
                    <AvatarFallback
                      className="text-xs font-semibold text-white"
                      style={{ background: a.color }}
                    >
                      {a.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="text-sm leading-snug text-foreground">
                      <span className="font-semibold">{a.student}</span> {a.action}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{a.detail}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground/60">{a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </FadeIn>
      </div>
    </div>
  )
}

function MiniTrend({ data }: { data: number[] }) {
  const config: ChartConfig = { v: { label: 'Skor', color: 'var(--chart-1)' } }
  const chartData = data.map((v, i) => ({ i, v }))
  return (
    <ChartContainer config={config} className="h-12 w-24">
      <AreaChart data={chartData} margin={{ top: 2, bottom: 2, left: 0, right: 0 }}>
        <defs>
          <linearGradient id="miniFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-v)" stopOpacity={0.4} />
            <stop offset="95%" stopColor="var(--color-v)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <Area dataKey="v" type="monotone" stroke="var(--color-v)" fill="url(#miniFill)" strokeWidth={1.5} />
      </AreaChart>
    </ChartContainer>
  )
}
