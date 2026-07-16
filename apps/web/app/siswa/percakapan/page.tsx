'use client'

import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Send, Mic, Square, Bot, Sparkles, Volume2 } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/page-header'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Waveform } from '@/components/dashboard/waveform'
import { useMicrophone } from '@/hooks/use-microphone'
import { cn } from '@/lib/utils'

interface Msg {
  id: number
  role: 'ai' | 'user'
  text: string
}

const SCENARIOS = [
  'Job Interview',
  'Ordering Food',
  'At the Airport',
  'Making Friends',
]

const INITIAL: Msg[] = [
  {
    id: 1,
    role: 'ai',
    text: "Hi Aisyah! I'm your AI conversation partner. Let's practice a job interview. Tell me, why do you want to work at our company?",
  },
]

const AI_REPLIES = [
  "That's a thoughtful answer! Your vocabulary is strong. Can you give a specific example of a project you're proud of?",
  'Great use of past tense there. Now, how would you describe your biggest strength in one sentence?',
  "Excellent! I noticed clear pronunciation. Let's wrap up — where do you see yourself in five years?",
]

export default function PercakapanPage() {
  const [messages, setMessages] = useState<Msg[]>(INITIAL)
  const [input, setInput] = useState('')
  const [scenario, setScenario] = useState(SCENARIOS[0])
  const [typing, setTyping] = useState(false)
  const replyIndex = useRef(0)
  const scrollRef = useRef<HTMLDivElement>(null)
  const mic = useMicrophone()
  const recording = mic.status === 'recording'

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, typing])

  async function toggleMic() {
    if (recording) {
      mic.stop()
    } else {
      mic.reset()
      await mic.start()
    }
  }

  function send() {
    if (!input.trim()) return
    const userMsg: Msg = { id: Date.now(), role: 'user', text: input.trim() }
    setMessages((m) => [...m, userMsg])
    setInput('')
    setTyping(true)
    setTimeout(() => {
      const reply = AI_REPLIES[replyIndex.current % AI_REPLIES.length]
      replyIndex.current += 1
      setMessages((m) => [...m, { id: Date.now() + 1, role: 'ai', text: reply }])
      setTyping(false)
    }, 1400)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Conversation"
        description="Latih percakapan natural dengan AI partner dalam berbagai skenario kehidupan nyata."
      />

      <div className="flex flex-wrap gap-2">
        {SCENARIOS.map((s) => (
          <button
            key={s}
            onClick={() => {
              setScenario(s)
              setMessages(INITIAL)
              replyIndex.current = 0
            }}
            className={cn(
              'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
              scenario === s
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:text-foreground',
            )}
          >
            {s}
          </button>
        ))}
      </div>

      <Card className="flex h-[60vh] flex-col overflow-hidden border-border">
        <div className="flex items-center gap-3 border-b border-border bg-muted/40 px-5 py-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Bot className="h-5 w-5" />
          </span>
          <div className="flex-1">
            <p className="text-sm font-semibold text-foreground">AI Tutor</p>
            <p className="flex items-center gap-1 text-xs text-success">
              <span className="h-1.5 w-1.5 rounded-full bg-success" /> Online • {scenario}
            </p>
          </div>
          <Badge variant="secondary" className="gap-1">
            <Sparkles className="h-3 w-3" /> Real-time
          </Badge>
        </div>

        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn('flex gap-3', m.role === 'user' && 'flex-row-reverse')}
            >
              <Avatar className="h-8 w-8 shrink-0">
                <AvatarFallback
                  className={cn(
                    'text-xs font-semibold',
                    m.role === 'ai' ? 'bg-primary/10 text-primary' : 'bg-accent/15 text-accent',
                  )}
                >
                  {m.role === 'ai' ? <Bot className="h-4 w-4" /> : 'AP'}
                </AvatarFallback>
              </Avatar>
              <div
                className={cn(
                  'max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
                  m.role === 'ai'
                    ? 'rounded-tl-sm bg-muted text-foreground'
                    : 'rounded-tr-sm bg-primary text-primary-foreground',
                )}
              >
                {m.text}
                {m.role === 'ai' && (
                  <button
                    className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
                    aria-label="Putar audio"
                  >
                    <Volume2 className="h-3 w-3" /> Dengarkan
                  </button>
                )}
              </div>
            </motion.div>
          ))}
          {typing && (
            <div className="flex gap-3">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary/10 text-primary">
                  <Bot className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
              <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm bg-muted px-4 py-3">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/50"
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-border p-3">
          {recording && (
            <div className="mb-2 flex items-center gap-3 rounded-full bg-rose-500/10 px-4 py-1.5">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-rose-500">
                <span className="h-2 w-2 animate-pulse rounded-full bg-rose-500" />
                {String(Math.floor(mic.seconds / 60)).padStart(2, '0')}:
                {String(mic.seconds % 60).padStart(2, '0')}
              </span>
              <Waveform active levels={mic.levels} bars={20} className="h-8 flex-1" />
            </div>
          )}
          {mic.errorMessage && !recording && (
            <p className="mb-2 px-2 text-xs text-destructive">{mic.errorMessage}</p>
          )}
          <div className="flex items-center gap-2">
            <Button
              variant={recording ? 'default' : 'outline'}
              size="icon"
              className={cn('shrink-0', recording && 'bg-rose-500 hover:bg-rose-600')}
              onClick={toggleMic}
              disabled={mic.status === 'requesting'}
              aria-label={recording ? 'Hentikan rekaman' : 'Rekam suara'}
            >
              {recording ? <Square className="h-4 w-4 fill-current" /> : <Mic className="h-4 w-4" />}
            </Button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder="Ketik jawabanmu dalam bahasa Inggris…"
              className="flex-1 rounded-full border border-border bg-background px-4 py-2.5 text-sm outline-none ring-ring focus-visible:ring-2"
            />
            <Button size="icon" className="shrink-0" onClick={send} aria-label="Kirim">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
