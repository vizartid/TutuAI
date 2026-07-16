'use client'

import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Pie,
  PieChart,
  Cell,
} from 'recharts'
import { TrendingUp, Clock, Target, Flame } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/page-header'
import { FadeIn, FadeInStagger, FadeInItem } from '@/components/dashboard/fade-in'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { SkillRadar } from '@/components/dashboard/skill-radar'
import { Card } from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import {
  currentStudent,
  personalTrend,
  timePerCategory,
  activityHeatmap,
} from '@/lib/mock-data'
import { cn } from '@/lib/utils'

const HEAT_COLORS = [
  'bg-muted',
  'bg-primary/25',
  'bg-primary/45',
  'bg-primary/70',
  'bg-primary',
]

export default function ProgressPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Progress Belajar"
        description="Pantau perkembangan kemampuan bahasa Inggrismu dari waktu ke waktu."
      />

      <FadeInStagger className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <FadeInItem>
          <KpiCard label="Skor Rata-rata" value={85} icon={Target} tone="primary" delta={6} />
        </FadeInItem>
        <FadeInItem>
          <KpiCard label="Total Waktu" value={12} suffix=" jam" icon={Clock} tone="accent" delta={8} />
        </FadeInItem>
        <FadeInItem>
          <KpiCard label="Streak" value={currentStudent.streak} suffix=" hari" icon={Flame} tone="brand" delta={15} />
        </FadeInItem>
        <FadeInItem>
          <KpiCard label="Kenaikan Skor" value={13} suffix=" poin" icon={TrendingUp} tone="success" delta={4} />
        </FadeInItem>
      </FadeInStagger>

      <div className="grid gap-6 lg:grid-cols-3">
        <FadeIn className="lg:col-span-2">
          <ChartCard
            title="Tren Skor Speaking"
            description="8 minggu terakhir"
          >
            <ChartContainer
              config={{ skor: { label: 'Skor', color: 'var(--chart-1)' } }}
              className="h-[280px] w-full"
            >
              <AreaChart data={personalTrend} margin={{ left: -16, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="fillSkor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-skor)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--color-skor)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis domain={[60, 100]} tickLine={false} axisLine={false} tickMargin={8} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  type="monotone"
                  dataKey="skor"
                  stroke="var(--color-skor)"
                  strokeWidth={2.5}
                  fill="url(#fillSkor)"
                />
              </AreaChart>
            </ChartContainer>
          </ChartCard>
        </FadeIn>

        <FadeIn>
          <ChartCard title="Peta Kemampuan" description="6 aspek penilaian">
            <SkillRadar scores={currentStudent.scores} primaryLabel="Skormu" />
          </ChartCard>
        </FadeIn>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <FadeIn>
          <ChartCard title="Waktu per Kategori" description="Total menit belajar">
            <ChartContainer
              config={{ menit: { label: 'Menit' } }}
              className="mx-auto aspect-square h-[240px]"
            >
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent nameKey="kategori" />} />
                <Pie
                  data={timePerCategory}
                  dataKey="menit"
                  nameKey="kategori"
                  innerRadius={55}
                  strokeWidth={4}
                >
                  {timePerCategory.map((e) => (
                    <Cell key={e.kategori} fill={e.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {timePerCategory.map((c) => (
                <div key={c.kategori} className="flex items-center gap-2 text-xs">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.fill }} />
                  <span className="text-muted-foreground">{c.kategori}</span>
                </div>
              ))}
            </div>
          </ChartCard>
        </FadeIn>

        <FadeIn className="lg:col-span-2">
          <Card className="h-full border-border p-6">
            <h3 className="text-base font-semibold text-foreground">Aktivitas Belajar</h3>
            <p className="mt-1 text-sm text-muted-foreground">12 minggu terakhir</p>
            <div className="mt-5 flex gap-1.5 overflow-x-auto pb-2">
              {activityHeatmap.map((week, wi) => (
                <div key={wi} className="flex flex-col gap-1.5">
                  {week.map((level, di) => (
                    <span
                      key={di}
                      className={cn('h-4 w-4 rounded-sm', HEAT_COLORS[level])}
                      title={`Level ${level}`}
                    />
                  ))}
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-end gap-2 text-xs text-muted-foreground">
              <span>Sedikit</span>
              {HEAT_COLORS.map((c, i) => (
                <span key={i} className={cn('h-3.5 w-3.5 rounded-sm', c)} />
              ))}
              <span>Banyak</span>
            </div>
          </Card>
        </FadeIn>
      </div>
    </div>
  )
}
