'use client'

import { Check, Lock, Play, Star, Route, Sparkles } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/page-header'
import { FadeIn, FadeInStagger, FadeInItem } from '@/components/dashboard/fade-in'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type NodeStatus = 'done' | 'current' | 'locked'

const PATH: { title: string; desc: string; status: NodeStatus; xp: number }[] = [
  { title: 'Dasar Percakapan', desc: 'Salam, perkenalan, dan ungkapan sehari-hari', status: 'done', xp: 100 },
  { title: 'Present Tense', desc: 'Menggunakan kata kerja bentuk sekarang', status: 'done', xp: 120 },
  { title: 'Pelafalan Bunyi "th"', desc: 'Latihan khusus bunyi yang sering keliru', status: 'done', xp: 80 },
  { title: 'Past Tense & Cerita', desc: 'Menceritakan pengalaman masa lalu', status: 'current', xp: 150 },
  { title: 'Percakapan Telepon', desc: 'Etika dan frasa saat menelepon', status: 'locked', xp: 130 },
  { title: 'Presentasi Singkat', desc: 'Menyampaikan ide dengan percaya diri', status: 'locked', xp: 200 },
]

export default function AdaptivePage() {
  const completed = PATH.filter((p) => p.status === 'done').length

  return (
    <div className="space-y-8">
      <PageHeader
        title="Adaptive Learning Path"
        description="Jalur belajar yang disesuaikan AI berdasarkan kemampuan dan kelemahanmu."
      />

      <FadeIn>
        <Card className="flex flex-col gap-4 border-border bg-gradient-to-br from-primary/8 to-accent/5 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Route className="h-6 w-6" />
            </span>
            <div>
              <p className="text-sm text-muted-foreground">Progres jalur belajar</p>
              <p className="font-heading text-2xl font-extrabold text-foreground">
                {completed} / {PATH.length} modul
              </p>
            </div>
          </div>
          <Badge className="w-fit gap-1 bg-accent/15 text-accent hover:bg-accent/15">
            <Sparkles className="h-3 w-3" /> Direkomendasikan untukmu
          </Badge>
        </Card>
      </FadeIn>

      <FadeInStagger className="relative space-y-0">
        {PATH.map((node, i) => (
          <FadeInItem key={node.title}>
            <div className="relative flex gap-4 pb-6">
              {/* Connector line */}
              {i < PATH.length - 1 && (
                <span
                  className={cn(
                    'absolute left-[22px] top-12 h-full w-0.5',
                    node.status === 'done' ? 'bg-primary' : 'bg-border',
                  )}
                />
              )}
              {/* Node icon */}
              <div
                className={cn(
                  'relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full',
                  node.status === 'done' && 'bg-primary text-primary-foreground',
                  node.status === 'current' && 'bg-accent text-accent-foreground ring-4 ring-accent/20',
                  node.status === 'locked' && 'bg-muted text-muted-foreground',
                )}
              >
                {node.status === 'done' && <Check className="h-5 w-5" />}
                {node.status === 'current' && <Play className="h-5 w-5" />}
                {node.status === 'locked' && <Lock className="h-4 w-4" />}
              </div>
              {/* Card */}
              <Card
                className={cn(
                  'flex flex-1 flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between',
                  node.status === 'current' && 'border-accent/50 ring-1 ring-accent/20',
                  node.status === 'locked' && 'opacity-70',
                )}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-foreground">{node.title}</h3>
                    <Badge variant="secondary" className="gap-0.5 px-1.5 py-0 text-[10px]">
                      <Star className="h-2.5 w-2.5" /> {node.xp} XP
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{node.desc}</p>
                </div>
                {node.status === 'current' && (
                  <Button size="sm" className="w-fit gap-1">
                    Lanjutkan <Play className="h-3.5 w-3.5" />
                  </Button>
                )}
                {node.status === 'done' && (
                  <Badge className="w-fit bg-success/15 text-success hover:bg-success/15">
                    Selesai
                  </Badge>
                )}
                {node.status === 'locked' && (
                  <Badge variant="outline" className="w-fit">
                    Terkunci
                  </Badge>
                )}
              </Card>
            </div>
          </FadeInItem>
        ))}
      </FadeInStagger>
    </div>
  )
}
