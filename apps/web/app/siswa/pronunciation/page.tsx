'use client'

import { useState } from 'react'
import {
  Volume2,
  Mic,
  ChevronLeft,
  ChevronRight,
  Check,
  Square,
  MicOff,
  AlertTriangle,
} from 'lucide-react'
import { PageHeader } from '@/components/dashboard/page-header'
import { FadeIn } from '@/components/dashboard/fade-in'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Waveform } from '@/components/dashboard/waveform'
import { useMicrophone } from '@/hooks/use-microphone'
import { cn } from '@/lib/utils'

const WORDS = [
  { word: 'thorough', ipa: '/ˈθʌr.ə/', tip: 'Bunyi "th" lembut, lidah di antara gigi.', accuracy: 78 },
  { word: 'comfortable', ipa: '/ˈkʌm.fə.tə.bəl/', tip: 'Sering disingkat jadi "kumf-ter-bul".', accuracy: 65 },
  { word: 'entrepreneur', ipa: '/ˌɒn.trə.prəˈnɜːr/', tip: 'Tekanan pada suku kata terakhir.', accuracy: 52 },
  { word: 'specifically', ipa: '/spəˈsɪf.ɪ.kəl.i/', tip: 'Jaga kejelasan bunyi "s" di awal.', accuracy: 84 },
]

export default function PronunciationPage() {
  const [index, setIndex] = useState(0)
  const [scored, setScored] = useState(false)
  const mic = useMicrophone()
  const word = WORDS[index]

  const recording = mic.status === 'recording'
  const micBlocked =
    mic.status === 'denied' || mic.status === 'error' || mic.status === 'unsupported'

  async function toggleRecord() {
    if (recording) {
      mic.stop()
      setScored(true)
    } else {
      setScored(false)
      mic.reset()
      await mic.start()
    }
  }

  function go(dir: number) {
    setIndex((i) => (i + dir + WORDS.length) % WORDS.length)
    setScored(false)
    mic.reset()
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Pronunciation Lab"
        description="Latih pelafalan kata-kata sulit dan dapatkan skor akurasi dari AI secara langsung."
      />

      <div className="mx-auto max-w-2xl">
        <FadeIn>
          <Card className="border-border p-8">
            <div className="flex items-center justify-between">
              <Badge variant="secondary">
                Kata {index + 1} / {WORDS.length}
              </Badge>
              <span className="text-xs text-muted-foreground">Tingkat: Menengah</span>
            </div>

            <div className="mt-8 text-center">
              <h2 className="font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
                {word.word}
              </h2>
              <p className="mt-2 font-mono text-lg text-muted-foreground">{word.ipa}</p>
              <button className="mx-auto mt-4 flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/20">
                <Volume2 className="h-4 w-4" /> Dengarkan contoh
              </button>
            </div>

            <div className="mt-8 rounded-xl bg-muted/50 p-4 text-center">
              <p className="text-sm leading-relaxed text-muted-foreground">{word.tip}</p>
            </div>

            <div className="mt-8 flex flex-col items-center">
              <Waveform
                active={recording}
                levels={recording ? mic.levels : undefined}
                className="mb-4 w-full max-w-sm"
              />
              <button
                onClick={toggleRecord}
                disabled={mic.status === 'requesting'}
                className={cn(
                  'relative flex h-16 w-16 items-center justify-center rounded-full text-primary-foreground shadow-lg transition-transform hover:scale-105 active:scale-95 disabled:opacity-70',
                  recording ? 'bg-rose-500' : 'bg-primary',
                )}
                aria-label={recording ? 'Hentikan rekaman' : 'Rekam pelafalan'}
              >
                {recording && (
                  <span
                    className="absolute inset-0 rounded-full bg-rose-500/40 animate-pulse-ring"
                    style={{ transform: `scale(${1 + mic.volume * 0.8})` }}
                  />
                )}
                {recording ? <Square className="h-5 w-5 fill-current" /> : <Mic className="h-6 w-6" />}
              </button>
              <p className="mt-3 text-sm text-muted-foreground">
                {mic.status === 'requesting'
                  ? 'Meminta izin mikrofon…'
                  : recording
                    ? 'Sedang mendengarkan… tekan untuk berhenti'
                    : 'Tekan & ucapkan kata di atas'}
              </p>

              {micBlocked && mic.errorMessage && (
                <div className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  {mic.status === 'denied' ? (
                    <MicOff className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span className="text-pretty leading-relaxed">{mic.errorMessage}</span>
                </div>
              )}
            </div>

            {scored && (
              <FadeIn className="mt-6 rounded-xl border border-success/30 bg-success/10 p-4">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-semibold text-success">
                    <Check className="h-4 w-4" /> Akurasi pelafalan
                  </span>
                  <span className="font-mono text-lg font-bold text-foreground">
                    {word.accuracy}%
                  </span>
                </div>
                <Progress value={word.accuracy} className="mt-2" />
                {mic.audioUrl && (
                  // eslint-disable-next-line jsx-a11y/media-has-caption
                  <audio controls src={mic.audioUrl} className="mt-3 h-9 w-full" />
                )}
              </FadeIn>
            )}

            <div className="mt-8 flex items-center justify-between">
              <Button variant="outline" size="sm" onClick={() => go(-1)} className="gap-1">
                <ChevronLeft className="h-4 w-4" /> Sebelumnya
              </Button>
              <Button size="sm" onClick={() => go(1)} className="gap-1">
                Selanjutnya <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        </FadeIn>
      </div>
    </div>
  )
}
