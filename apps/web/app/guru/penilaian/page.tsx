'use client'

import { useState } from 'react'
import {
  Play,
  Pause,
  CheckCircle2,
  Clock,
  Sparkles,
  ChevronRight,
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Textarea } from '@/components/ui/textarea'
import { PageHeader } from '@/components/dashboard/page-header'
import { SkillRadar } from '@/components/dashboard/skill-radar'
import { ChartCard } from '@/components/dashboard/chart-card'
import { FadeIn } from '@/components/dashboard/fade-in'
import { Waveform } from '@/components/dashboard/waveform'
import { students } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

interface Submission {
  id: string
  studentIdx: number
  topic: string
  duration: string
  submitted: string
  status: 'pending' | 'reviewed'
  transcript: string
}

const submissions: Submission[] = [
  { id: 'sub1', studentIdx: 0, topic: 'Technology in Education', duration: '1:42', submitted: '5 menit lalu', status: 'pending', transcript: 'I think technology has changed the way we learn. For example, students can now access many resources online and learn at their own pace...' },
  { id: 'sub2', studentIdx: 1, topic: 'My Daily Routine', duration: '1:18', submitted: '22 menit lalu', status: 'pending', transcript: 'Every morning I wake up at five o\'clock. After that, I prepare myself for school and have breakfast with my family...' },
  { id: 'sub3', studentIdx: 4, topic: 'Future Plans', duration: '2:05', submitted: '1 jam lalu', status: 'pending', transcript: 'In the future, I would like to become a software engineer because I am very interested in building applications...' },
  { id: 'sub4', studentIdx: 2, topic: 'Environment', duration: '1:55', submitted: '3 jam lalu', status: 'reviewed', transcript: 'Protecting our environment is very important for the next generation. We should reduce plastic usage and plant more trees...' },
]

export default function AssessmentPage() {
  const [activeId, setActiveId] = useState(submissions[0].id)
  const [playing, setPlaying] = useState(false)
  const [feedback, setFeedback] = useState('')
  const active = submissions.find((s) => s.id === activeId)!
  const student = students[active.studentIdx]

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Penilaian Speaking"
        description="Tinjau rekaman siswa, lihat analisis AI, dan beri umpan balik."
      />

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        {/* Queue */}
        <FadeIn>
          <Card className="p-0">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h3 className="font-heading text-sm font-bold text-foreground">
                Antrian Review
              </h3>
              <Badge variant="secondary">
                {submissions.filter((s) => s.status === 'pending').length} menunggu
              </Badge>
            </div>
            <div className="divide-y divide-border">
              {submissions.map((sub) => {
                const st = students[sub.studentIdx]
                const isActive = sub.id === activeId
                return (
                  <button
                    key={sub.id}
                    onClick={() => {
                      setActiveId(sub.id)
                      setPlaying(false)
                    }}
                    className={cn(
                      'flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-secondary/50',
                      isActive && 'bg-secondary/70',
                    )}
                  >
                    <Avatar className="h-9 w-9 shrink-0">
                      <AvatarFallback
                        className="text-xs font-semibold text-white"
                        style={{ background: st.avatarColor }}
                      >
                        {st.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        {st.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {sub.topic}
                      </p>
                    </div>
                    {sub.status === 'pending' ? (
                      <Clock className="h-4 w-4 shrink-0 text-brand" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                    )}
                  </button>
                )
              })}
            </div>
          </Card>
        </FadeIn>

        {/* Detail */}
        <FadeIn className="space-y-6">
          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar className="h-11 w-11">
                  <AvatarFallback
                    className="text-sm font-semibold text-white"
                    style={{ background: student.avatarColor }}
                  >
                    {student.initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-heading font-bold text-foreground">{student.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {student.className} • {active.topic}
                  </p>
                </div>
              </div>
              {active.status === 'reviewed' ? (
                <Badge className="gap-1 bg-success/15 text-success">
                  <CheckCircle2 className="h-3 w-3" /> Sudah dinilai
                </Badge>
              ) : (
                <Badge className="gap-1 bg-brand/20 text-brand-foreground">
                  <Clock className="h-3 w-3" /> Menunggu
                </Badge>
              )}
            </div>

            {/* Audio player */}
            <div className="mt-5 flex items-center gap-4 rounded-xl border border-border bg-secondary/40 p-4">
              <Button
                size="icon"
                onClick={() => setPlaying((p) => !p)}
                className="h-12 w-12 shrink-0 rounded-full"
                aria-label={playing ? 'Jeda' : 'Putar'}
              >
                {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </Button>
              <div className="flex-1">
                <Waveform active={playing} bars={40} className="h-10" />
              </div>
              <span className="font-mono text-sm text-muted-foreground">
                {active.duration}
              </span>
            </div>
          </Card>

          {/* AI analysis */}
          <div className="grid gap-6 md:grid-cols-2">
            <ChartCard
              title="Analisis AI"
              description="6 aspek kemampuan"
              action={<Sparkles className="h-4 w-4 text-accent" />}
            >
              <SkillRadar scores={student.scores} primaryLabel="Skor" />
            </ChartCard>

            <Card className="p-5">
              <h3 className="mb-3 font-heading text-base font-bold text-foreground">
                Transkrip
              </h3>
              <p className="rounded-lg bg-secondary/40 p-3 text-sm leading-relaxed text-muted-foreground">
                {active.transcript}
              </p>
              <div className="mt-4 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Catatan AI
                </p>
                <ul className="space-y-1.5 text-sm text-foreground">
                  <li className="flex gap-2">
                    <span className="text-success">+</span> Kosakata bervariasi dan tepat konteks
                  </li>
                  <li className="flex gap-2">
                    <span className="text-success">+</span> Struktur kalimat jelas
                  </li>
                  <li className="flex gap-2">
                    <span className="text-brand-foreground">!</span> Perlu perbaikan pada pelafalan /θ/
                  </li>
                </ul>
              </div>
            </Card>
          </div>

          {/* Feedback */}
          <Card className="p-5">
            <h3 className="mb-3 font-heading text-base font-bold text-foreground">
              Umpan Balik Guru
            </h3>
            <Textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Tulis umpan balik untuk siswa..."
              className="min-h-24 resize-none"
            />
            <div className="mt-3 flex items-center justify-end gap-2">
              <Button variant="outline">Simpan Draf</Button>
              <Button className="gap-2">
                Kirim Penilaian <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        </FadeIn>
      </div>
    </div>
  )
}
