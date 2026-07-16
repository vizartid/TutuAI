'use client'

import { FlaskConical, Target, Compass, Award, Clock, ArrowRight, CheckCircle2 } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/page-header'
import { FadeIn, FadeInStagger, FadeInItem } from '@/components/dashboard/fade-in'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'

const TESTS = [
  {
    icon: Compass,
    title: 'Tes Penempatan (Placement)',
    desc: 'Menentukan level CEFR awalmu untuk menyesuaikan jalur belajar.',
    duration: '20 menit',
    status: 'done',
    result: 'B1 - Intermediate',
    tone: 'primary' as const,
  },
  {
    icon: Target,
    title: 'Tes Diagnostik Keterampilan',
    desc: 'Mengidentifikasi kekuatan dan kelemahan di 6 aspek berbicara.',
    duration: '25 menit',
    status: 'available',
    tone: 'accent' as const,
  },
  {
    icon: Award,
    title: 'Tes Sumatif Bulanan',
    desc: 'Evaluasi menyeluruh untuk mengukur perkembangan bulanan.',
    duration: '40 menit',
    status: 'available',
    tone: 'brand' as const,
  },
  {
    icon: FlaskConical,
    title: 'Tes Sertifikasi TuturAI',
    desc: 'Raih sertifikat resmi level kemampuanmu. Butuh level B1+.',
    duration: '60 menit',
    status: 'locked',
    tone: 'primary' as const,
  },
]

const TONE_MAP = {
  primary: 'bg-primary/10 text-primary',
  accent: 'bg-accent/15 text-accent',
  brand: 'bg-brand/20 text-brand-foreground',
}

const CEFR = [
  { level: 'A1', label: 'Pemula' },
  { level: 'A2', label: 'Dasar' },
  { level: 'B1', label: 'Menengah' },
  { level: 'B2', label: 'Menengah Atas' },
  { level: 'C1', label: 'Mahir' },
  { level: 'C2', label: 'Ahli' },
]

export default function TesPage() {
  const currentLevel = 'B1'
  const currentIndex = CEFR.findIndex((c) => c.level === currentLevel)

  return (
    <div className="space-y-8">
      <PageHeader
        title="Tes Pedagogis"
        description="Asesmen terstruktur berbasis kerangka CEFR untuk mengukur kemampuan bahasa Inggrismu secara objektif."
      />

      {/* CEFR progress */}
      <FadeIn>
        <Card className="border-border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Level CEFR saat ini</p>
              <p className="font-heading text-2xl font-extrabold text-foreground">
                {currentLevel} — Intermediate
              </p>
            </div>
            <Badge className="gap-1 bg-primary/10 text-primary hover:bg-primary/10">
              <CheckCircle2 className="h-3 w-3" /> Terverifikasi
            </Badge>
          </div>
          <div className="mt-6 flex gap-1.5">
            {CEFR.map((c, i) => (
              <div key={c.level} className="flex-1">
                <div
                  className={`h-2 rounded-full ${
                    i <= currentIndex ? 'bg-primary' : 'bg-muted'
                  }`}
                />
                <p
                  className={`mt-2 text-center text-xs font-medium ${
                    i === currentIndex ? 'text-primary' : 'text-muted-foreground'
                  }`}
                >
                  {c.level}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </FadeIn>

      <FadeInStagger className="grid gap-4 sm:grid-cols-2">
        {TESTS.map((t) => (
          <FadeInItem key={t.title}>
            <Card className="flex h-full flex-col p-6">
              <div className="flex items-start justify-between">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${TONE_MAP[t.tone]}`}
                >
                  <t.icon className="h-5 w-5" />
                </span>
                {t.status === 'done' && (
                  <Badge className="bg-success/15 text-success hover:bg-success/15">Selesai</Badge>
                )}
                {t.status === 'available' && <Badge variant="secondary">Tersedia</Badge>}
                {t.status === 'locked' && <Badge variant="outline">Terkunci</Badge>}
              </div>
              <h3 className="mt-4 text-base font-semibold text-foreground">{t.title}</h3>
              <p className="mt-1 flex-1 text-pretty text-sm leading-relaxed text-muted-foreground">
                {t.desc}
              </p>
              <div className="mt-4 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" /> {t.duration}
                </span>
                {t.status === 'done' ? (
                  <span className="text-sm font-semibold text-success">{t.result}</span>
                ) : (
                  <Button
                    size="sm"
                    variant={t.status === 'locked' ? 'outline' : 'default'}
                    disabled={t.status === 'locked'}
                    className="gap-1"
                  >
                    {t.status === 'locked' ? 'Terkunci' : 'Mulai Tes'}
                    {t.status !== 'locked' && <ArrowRight className="h-3.5 w-3.5" />}
                  </Button>
                )}
              </div>
            </Card>
          </FadeInItem>
        ))}
      </FadeInStagger>
    </div>
  )
}
