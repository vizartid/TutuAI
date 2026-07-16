'use client'

import { useState } from 'react'
import * as Icons from 'lucide-react'
import { Lock } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/page-header'
import { FadeInStagger, FadeInItem } from '@/components/dashboard/fade-in'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { achievements } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

const CATEGORIES = ['Semua', 'Speaking', 'Vocabulary', 'Listening', 'Streak', 'Social']

export default function AchievementsPage() {
  const [cat, setCat] = useState('Semua')
  const unlockedCount = achievements.filter((a) => a.unlocked).length
  const filtered =
    cat === 'Semua' ? achievements : achievements.filter((a) => a.category === cat)

  return (
    <div className="space-y-8">
      <PageHeader
        title="Pencapaian"
        description={`Kamu telah membuka ${unlockedCount} dari ${achievements.length} lencana. Teruskan!`}
      />

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={cn(
              'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
              cat === c
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:text-foreground',
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <FadeInStagger className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {filtered.map((a) => {
          const Icon = (Icons[a.icon as keyof typeof Icons] ||
            Icons.Award) as Icons.LucideIcon
          return (
            <FadeInItem key={a.id}>
              <Card
                className={cn(
                  'group relative flex h-full flex-col items-center gap-3 p-5 text-center transition-all',
                  a.unlocked
                    ? 'border-border hover:-translate-y-1 hover:shadow-md'
                    : 'border-dashed border-border bg-muted/30',
                )}
              >
                <div
                  className={cn(
                    'flex h-16 w-16 items-center justify-center rounded-2xl',
                    a.unlocked
                      ? 'bg-gradient-to-br from-primary/20 to-accent/20 text-primary'
                      : 'bg-muted text-muted-foreground',
                  )}
                >
                  {a.unlocked ? (
                    <Icon className="h-8 w-8" />
                  ) : (
                    <Lock className="h-7 w-7" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{a.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {a.desc}
                  </p>
                </div>
                {a.unlocked ? (
                  <Badge className="bg-success/15 text-success hover:bg-success/15">
                    Terbuka
                  </Badge>
                ) : (
                  <div className="w-full">
                    <Progress value={a.progress ?? 0} className="h-1.5" />
                    <p className="mt-1.5 text-xs text-muted-foreground">{a.progress}%</p>
                  </div>
                )}
              </Card>
            </FadeInItem>
          )
        })}
      </FadeInStagger>
    </div>
  )
}
