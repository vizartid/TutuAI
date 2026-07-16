'use client'

import { useState } from 'react'
import { Play, Pause, RotateCcw, Headphones, Check, X } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/page-header'
import { FadeIn } from '@/components/dashboard/fade-in'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

const QUESTIONS = [
  {
    q: 'What is the main topic of the conversation?',
    options: ['Booking a hotel', 'Planning a trip', 'Ordering food', 'A job interview'],
    answer: 1,
  },
  {
    q: 'When are they planning to leave?',
    options: ['Next Monday', 'This weekend', 'Next month', 'Tomorrow'],
    answer: 1,
  },
  {
    q: 'How will they travel?',
    options: ['By plane', 'By train', 'By car', 'By bus'],
    answer: 2,
  },
]

export default function ListeningPage() {
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(35)
  const [answers, setAnswers] = useState<(number | null)[]>([null, null, null])
  const [submitted, setSubmitted] = useState(false)

  const correct = answers.filter((a, i) => a === QUESTIONS[i].answer).length

  function choose(qi: number, oi: number) {
    if (submitted) return
    setAnswers((prev) => prev.map((a, i) => (i === qi ? oi : a)))
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Listening Comprehension"
        description="Dengarkan percakapan dan uji pemahamanmu melalui pertanyaan."
      />

      <div className="mx-auto max-w-2xl space-y-6">
        <FadeIn>
          <Card className="border-border p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Headphones className="h-6 w-6" />
              </span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-foreground">Travel Plans Conversation</p>
                <p className="text-xs text-muted-foreground">Durasi 1:24 • Tingkat Menengah</p>
              </div>
              <Badge variant="secondary">Audio</Badge>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <Button
                size="icon"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? 'Jeda' : 'Putar'}
              >
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </Button>
              <div className="flex-1">
                <Progress value={progress} />
                <div className="mt-1 flex justify-between text-xs text-muted-foreground">
                  <span>0:29</span>
                  <span>1:24</span>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setProgress(0)}
                aria-label="Ulang"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        </FadeIn>

        <FadeIn className="space-y-4">
          {QUESTIONS.map((item, qi) => (
            <Card key={qi} className="border-border p-5">
              <p className="text-sm font-semibold text-foreground">
                {qi + 1}. {item.q}
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {item.options.map((opt, oi) => {
                  const selected = answers[qi] === oi
                  const isCorrect = oi === item.answer
                  const showState = submitted && (selected || isCorrect)
                  return (
                    <button
                      key={oi}
                      onClick={() => choose(qi, oi)}
                      className={cn(
                        'flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors',
                        !submitted && selected && 'border-primary bg-primary/5',
                        !submitted && !selected && 'border-border hover:border-primary/40',
                        showState && isCorrect && 'border-success bg-success/10 text-success',
                        showState && selected && !isCorrect && 'border-destructive bg-destructive/10 text-destructive',
                        submitted && !showState && 'border-border opacity-60',
                      )}
                    >
                      {opt}
                      {showState && isCorrect && <Check className="h-4 w-4 shrink-0" />}
                      {showState && selected && !isCorrect && <X className="h-4 w-4 shrink-0" />}
                    </button>
                  )
                })}
              </div>
            </Card>
          ))}
        </FadeIn>

        {submitted ? (
          <FadeIn>
            <Card className="border-primary/30 bg-primary/5 p-6 text-center">
              <p className="font-heading text-3xl font-extrabold text-foreground">
                {correct}/{QUESTIONS.length}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                jawaban benar • +{correct * 15} XP
              </p>
              <Button
                className="mt-4"
                variant="outline"
                onClick={() => {
                  setSubmitted(false)
                  setAnswers([null, null, null])
                }}
              >
                Coba lagi
              </Button>
            </Card>
          </FadeIn>
        ) : (
          <Button
            className="w-full"
            disabled={answers.some((a) => a === null)}
            onClick={() => setSubmitted(true)}
          >
            Kumpulkan Jawaban
          </Button>
        )}
      </div>
    </div>
  )
}
