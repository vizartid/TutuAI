'use client'

import { useState } from 'react'
import { RotateCw, Volume2, BookText, Check } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/page-header'
import { FadeIn, FadeInStagger, FadeInItem } from '@/components/dashboard/fade-in'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { vocabularyWords } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

const EXAMPLES: Record<string, string> = {
  thorough: 'She did a thorough review of the report.',
  eloquent: 'He gave an eloquent speech at graduation.',
  resilient: 'The community proved remarkably resilient.',
  ambiguous: 'The instructions were ambiguous and confusing.',
  pragmatic: 'We need a pragmatic solution, not a perfect one.',
  inevitable: 'Change is inevitable in any organization.',
}

export default function VocabularyPage() {
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const word = vocabularyWords[index]
  const mastered = vocabularyWords.filter((w) => w.mastery >= 80).length

  function next() {
    setFlipped(false)
    setIndex((i) => (i + 1) % vocabularyWords.length)
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Vocabulary"
        description="Perkaya kosakatamu dengan kartu interaktif dan pantau tingkat penguasaan."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <FadeIn>
          <div className="flex flex-col items-center">
            <button
              onClick={() => setFlipped((f) => !f)}
              className="group relative h-72 w-full max-w-md [perspective:1200px]"
              aria-label="Balik kartu"
            >
              <div
                className={cn(
                  'relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d]',
                  flipped && '[transform:rotateY(180deg)]',
                )}
              >
                {/* Front */}
                <Card className="absolute inset-0 flex flex-col items-center justify-center gap-3 border-border [backface-visibility:hidden]">
                  <Badge variant="secondary" className="gap-1">
                    <BookText className="h-3 w-3" /> Kata {index + 1}/{vocabularyWords.length}
                  </Badge>
                  <h2 className="font-heading text-4xl font-extrabold text-foreground">
                    {word.word}
                  </h2>
                  <span className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Volume2 className="h-4 w-4" /> klik untuk melihat arti
                  </span>
                </Card>
                {/* Back */}
                <Card className="absolute inset-0 flex flex-col items-center justify-center gap-3 border-primary/40 bg-primary/5 p-6 text-center [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  <p className="text-sm font-medium uppercase tracking-wide text-primary">Arti</p>
                  <h3 className="font-heading text-3xl font-bold text-foreground">{word.meaning}</h3>
                  <p className="text-pretty text-sm italic leading-relaxed text-muted-foreground">
                    &ldquo;{EXAMPLES[word.word]}&rdquo;
                  </p>
                </Card>
              </div>
            </button>

            <div className="mt-6 flex gap-3">
              <Button variant="outline" onClick={() => setFlipped((f) => !f)} className="gap-2">
                <RotateCw className="h-4 w-4" /> Balik
              </Button>
              <Button onClick={next} className="gap-2">
                <Check className="h-4 w-4" /> Sudah hafal
              </Button>
            </div>
          </div>
        </FadeIn>

        <div className="space-y-4">
          <Card className="border-border p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Dikuasai</span>
              <span className="font-heading text-2xl font-extrabold text-foreground">
                {mastered}/{vocabularyWords.length}
              </span>
            </div>
            <Progress value={(mastered / vocabularyWords.length) * 100} className="mt-3" />
          </Card>

          <h2 className="text-sm font-semibold text-foreground">Daftar Kata</h2>
          <FadeInStagger className="space-y-2">
            {vocabularyWords.map((w, i) => (
              <FadeInItem key={w.word}>
                <button
                  onClick={() => {
                    setIndex(i)
                    setFlipped(false)
                  }}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors hover:border-primary/50',
                    i === index ? 'border-primary bg-primary/5' : 'border-border',
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">{w.word}</p>
                    <p className="truncate text-xs text-muted-foreground">{w.meaning}</p>
                  </div>
                  <div className="w-16 shrink-0">
                    <Progress value={w.mastery} className="h-1.5" />
                    <p className="mt-1 text-right text-[10px] text-muted-foreground">{w.mastery}%</p>
                  </div>
                </button>
              </FadeInItem>
            ))}
          </FadeInStagger>
        </div>
      </div>
    </div>
  )
}
