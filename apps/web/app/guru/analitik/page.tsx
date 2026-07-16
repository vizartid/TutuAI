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
import { TrendingUp, Clock, AlertTriangle, Gauge } from 'lucide-react'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/dashboard/page-header'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { SkillRadar } from '@/components/dashboard/skill-radar'
import { FadeIn, FadeInStagger, FadeInItem } from '@/components/dashboard/fade-in'
import {
  weeklyTrend,
  timePerCategory,
  fluencyDistribution,
  frequentErrors,
  classAverageScores,
  TARGET_SCORES,
  activityHeatmap,
} from '@/lib/mock-data'

const trendConfig = {
  kelas: { label: 'Rata-rata Kelas', color: 'var(--chart-1)' },
  terbaik: { label: 'Top 5 Siswa', color: 'var(--chart-2)' },
} satisfies ChartConfig

const timeConfig = {
  menit: { label: 'Menit', color: 'var(--chart-1)' },
} satisfies ChartConfig

const fluencyConfig = {
  value: { label: 'Siswa' },
} satisfies ChartConfig

export default function AnalyticsPage() {
  const maxHeat = Math.max(...activityHeatmap.flat())
  const maxErr = Math.max(...frequentErrors.map((e) => e.siswa))

  return (
    <div className="space-y-8">
      <PageHeader
        title="Analitik Mendalam"
        description="Tren performa, distribusi kemampuan, dan pola belajar kelas secara menyeluruh."
      />

      <FadeInStagger className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <FadeInItem>
          <KpiCard label="Skor Rata-rata Kelas" value={82} icon={Gauge} tone="primary" delta={5} />
        </FadeInItem>
        <FadeInItem>
          <KpiCard label="Total Jam Latihan" value={486} suffix=" jam" icon={Clock} tone="accent" delta={12} />
        </FadeInItem>
        <FadeInItem>
          <KpiCard label="Kenaikan Bulanan" value={8} suffix=" poin" icon={TrendingUp} tone="success" delta={3} />
        </FadeInItem>
        <FadeInItem>
          <KpiCard label="Error per Sesi" value={4.2} icon={AlertTriangle} tone="accent" delta={-9} />
        </FadeInItem>
      </FadeInStagger>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <FadeIn className="lg:col-span-2">
          <ChartCard
            title="Tren Skor Kelas"
            description="12 minggu terakhir"
          >
            <ChartContainer config={trendConfig} className="h-[300px] w-full">
              <AreaChart data={weeklyTrend} margin={{ left: -12, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="aKelas" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-kelas)" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="var(--color-kelas)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="aTerbaik" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-terbaik)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--color-terbaik)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} domain={[50, 100]} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  type="monotone"
                  dataKey="terbaik"
                  stroke="var(--color-terbaik)"
                  fill="url(#aTerbaik)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="kelas"
                  stroke="var(--color-kelas)"
                  fill="url(#aKelas)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ChartContainer>
          </ChartCard>
        </FadeIn>

        <FadeIn>
          <ChartCard
            title="Distribusi Kefasihan"
            description="Sebaran tingkat kelancaran"
          >
            <ChartContainer config={fluencyConfig} className="mx-auto aspect-square h-[260px]">
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent nameKey="kategori" />} />
                <Pie
                  data={fluencyDistribution}
                  dataKey="value"
                  nameKey="kategori"
                  innerRadius={58}
                  strokeWidth={4}
                >
                  {fluencyDistribution.map((d, i) => (
                    <Cell key={i} fill={d.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {fluencyDistribution.map((d) => (
                <div key={d.kategori} className="flex items-center gap-2 text-sm">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: d.fill }}
                  />
                  <span className="text-muted-foreground">{d.kategori}</span>
                  <span className="ml-auto font-semibold text-foreground">{d.value}%</span>
                </div>
              ))}
            </div>
          </ChartCard>
        </FadeIn>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <FadeIn>
          <ChartCard
            title="Waktu Latihan per Kategori"
            description="Total menit minggu ini"
          >
            <ChartContainer config={timeConfig} className="h-[280px] w-full">
              <BarChart data={timePerCategory} layout="vertical" margin={{ left: 12, right: 16 }}>
                <CartesianGrid horizontal={false} strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis type="number" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis
                  type="category"
                  dataKey="kategori"
                  tickLine={false}
                  axisLine={false}
                  width={96}
                  fontSize={12}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="menit" radius={[0, 6, 6, 0]}>
                  {timePerCategory.map((d, i) => (
                    <Cell key={i} fill={d.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          </ChartCard>
        </FadeIn>

        <FadeIn>
          <ChartCard
            title="Perbandingan Kemampuan vs Target"
            description="Rata-rata kelas terhadap target kurikulum"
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <FadeIn className="lg:col-span-2">
          <Card className="p-6">
            <h3 className="font-heading text-base font-semibold text-foreground">
              Peta Aktivitas Kelas
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Intensitas latihan 12 minggu terakhir (per hari)
            </p>
            <div className="mt-5 flex gap-1.5 overflow-x-auto pb-2">
              {activityHeatmap.map((week, wi) => (
                <div key={wi} className="flex flex-col gap-1.5">
                  {week.map((val, di) => {
                    const intensity = val / maxHeat
                    return (
                      <div
                        key={di}
                        className="h-4 w-4 rounded-sm"
                        style={{
                          backgroundColor:
                            val === 0
                              ? 'var(--muted)'
                              : `color-mix(in oklch, var(--primary) ${Math.round(
                                  intensity * 100,
                                )}%, var(--muted))`,
                        }}
                        title={`${val} sesi`}
                      />
                    )
                  })}
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <span>Sedikit</span>
              <div className="flex gap-1">
                {[0.15, 0.4, 0.65, 0.9].map((o) => (
                  <span
                    key={o}
                    className="h-3 w-3 rounded-sm"
                    style={{
                      backgroundColor: `color-mix(in oklch, var(--primary) ${o * 100}%, var(--muted))`,
                    }}
                  />
                ))}
              </div>
              <span>Banyak</span>
            </div>
          </Card>
        </FadeIn>

        <FadeIn>
          <Card className="p-6">
            <h3 className="font-heading text-base font-semibold text-foreground">
              Kesalahan Paling Sering
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Fokus perbaikan minggu ini
            </p>
            <div className="mt-5 space-y-4">
              {frequentErrors.map((e) => (
                <div key={e.jenis}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-foreground">{e.jenis}</span>
                    <Badge variant="secondary" className="text-xs">
                      {e.siswa}x
                    </Badge>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-destructive/70"
                      style={{
                        width: `${(e.siswa / maxErr) * 100}%`,
                      }}
                    />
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
