'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, X, Trophy, ListChecks, ChevronRight } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/page-header'
import { FadeIn } from '@/components/dashboard/fade-in'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ProgressRing } from '@/components/dashboard/progress-ring'
import { cn } from '@/lib/utils'

const QUIZ = [
  { q: 'Choose the correct form: "She ___ to school every day."', options: ['go', 'goes', 'going', 'gone'], answer: 1 },
  { q: 'What is the synonym of "happy"?', options: ['sad', 'angry', 'joyful', 'tired'], answer: 2 },
  { q: 'Pick the correct past tense of "run".', options: ['runned', 'ran', 'runs', 'running'], answer: 1 },
  { q: 'Complete: "If it rains, we ___ stay home."', options: ['will', 'would', 'are', 'have'], answer: 0 },
  { q: 'Which word is a preposition?', options: ['quickly', 'under', 'beautiful', 'jump'], answer: 1 },
]

export default function QuizPage() {
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)
  const [locked, setLocked] = useState(false)

  const item = QUIZ[current]

  function pick(oi: number) {
    if (locked) return
    setSelected(oi)
    setLocked(true)
    if (oi === item.answer) setScore((s) => s + 1)
  }

  function next() {
    if (current + 1 >= QUIZ.length) {
      setDone(true)
      return
    }
    setCurrent((c) => c + 1)
    setSelected(null)
    setLocked(false)
  }

  function restart() {
    setCurrent(0)
    setSelected(null)
    setScore(0)
    setDone(false)
    setLocked(false)
  }

  const pct = Math.round((score / QUIZ.length) * 100)

  return (
    <div className="space-y-8">
      <PageHeader
        title="Quiz Harian"
        description="Uji pemahaman grammar dan vocabulary-mu. Selesaikan untuk meraih XP bonus."
      />

      <div className="mx-auto max-w-2xl">
        {!done ? (
          <FadeIn>
            <Card className="border-border p-6">
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="gap-1">
                  <ListChecks className="h-3 w-3" /> Soal {current + 1}/{QUIZ.length}
                </Badge>
                <span className="text-sm font-medium text-muted-foreground">Skor: {score}</span>
              </div>
              <Progress value={((current + (locked ? 1 : 0)) / QUIZ.length) * 100} className="mt-3" />

              <AnimatePresence mode="wait">
                <motion.div
                  key={current}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <h2 className="mt-6 text-pretty text-lg font-semibold leading-relaxed text-foreground">
                    {item.q}
                  </h2>
                  <div className="mt-5 space-y-3">
                    {item.options.map((opt, oi) => {
                      const isAnswer = oi === item.answer
                      const isSelected = oi === selected
                      return (
                        <button
                          key={oi}
                          onClick={() => pick(oi)}
                          disabled={locked}
                          className={cn(
                            'flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors',
                            !locked && 'border-border hover:border-primary/50 hover:bg-muted/50',
                            locked && isAnswer && 'border-success bg-success/10 text-success',
                            locked && isSelected && !isAnswer && 'border-destructive bg-destructive/10 text-destructive',
                            locked && !isAnswer && !isSelected && 'border-border opacity-60',
                          )}
                        >
                          {opt}
                          {locked && isAnswer && <Check className="h-4 w-4" />}
                          {locked && isSelected && !isAnswer && <X className="h-4 w-4" />}
                        </button>
                      )
                    })}
                  </div>
                </motion.div>
              </AnimatePresence>

              {locked && (
                <Button className="mt-6 w-full gap-2" onClick={next}>
                  {current + 1 >= QUIZ.length ? 'Lihat Hasil' : 'Soal Berikutnya'}
                  <ChevronRight className="h-4 w-4" />
                </Button>
              )}
            </Card>
          </FadeIn>
        ) : (
          <FadeIn>
            <Card className="flex flex-col items-center gap-4 border-border p-8 text-center">
              <ProgressRing value={pct} size={140} label={`${score}/${QUIZ.length}`} sublabel="benar" />
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-500" />
                <h2 className="text-xl font-bold text-foreground">
                  {pct >= 80 ? 'Luar biasa!' : pct >= 50 ? 'Bagus!' : 'Terus berlatih!'}
                </h2>
              </div>
              <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
                Kamu menjawab {score} dari {QUIZ.length} soal dengan benar dan mendapatkan{' '}
                <span className="font-semibold text-foreground">+{score * 20} XP</span>.
              </p>
              <Button onClick={restart} className="mt-2">
                Ulangi Quiz
              </Button>
            </Card>
          </FadeIn>
        )}
      </div>
    </div>
  )
}
