'use client'

import { useState } from 'react'
import * as Icons from 'lucide-react'
import { PageHeader } from '@/components/dashboard/page-header'
import { FadeIn, FadeInStagger, FadeInItem } from '@/components/dashboard/fade-in'
import { SpeakingSession } from '@/components/student/speaking-session'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { speakingTopics } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

const LEVEL_STYLES: Record<string, string> = {
  Pemula: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  Menengah: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  Lanjutan: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
}

export default function SpeakingPage() {
  const [topic, setTopic] = useState(speakingTopics[2].title)

  return (
    <div className="space-y-8">
      <PageHeader
        title="Speaking Practice"
        description="Pilih topik, jawab pertanyaan dari AI Tutor, dan dapatkan analisis ucapan secara langsung."
      />

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <FadeIn>
          <SpeakingSession topic={topic} />
        </FadeIn>

        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-foreground">Pilih Topik</h2>
          <FadeInStagger className="grid grid-cols-2 gap-3">
            {speakingTopics.map((t) => {
              const Icon = (Icons[t.icon as keyof typeof Icons] ||
                Icons.MessageCircle) as Icons.LucideIcon
              const active = t.title === topic
              return (
                <FadeInItem key={t.id}>
                  <button
                    onClick={() => setTopic(t.title)}
                    className={cn(
                      'flex h-full w-full flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all hover:border-primary/50 hover:shadow-sm',
                      active
                        ? 'border-primary bg-primary/5 ring-1 ring-primary'
                        : 'border-border bg-card',
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-9 w-9 items-center justify-center rounded-lg',
                        active ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground',
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-sm font-semibold text-foreground">{t.title}</span>
                    <Badge
                      variant="secondary"
                      className={cn('px-1.5 py-0 text-[10px]', LEVEL_STYLES[t.level])}
                    >
                      {t.level}
                    </Badge>
                  </button>
                </FadeInItem>
              )
            })}
          </FadeInStagger>

          <Card className="border-border bg-muted/40 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Icons.Lightbulb className="h-4 w-4 text-amber-500" /> Tips
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Bicara dengan tempo natural dan jangan takut salah. AI Tutor akan memberi
              umpan balik per aspek agar kamu tahu bagian mana yang perlu ditingkatkan.
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}
