'use client'

import { useState } from 'react'
import { Mail, School, GraduationCap, Bell, Volume2, Globe, Palette } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/page-header'
import { FadeIn } from '@/components/dashboard/fade-in'
import { Card } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { ProgressRing } from '@/components/dashboard/progress-ring'
import { ThemeToggle } from '@/components/dashboard/theme-toggle'
import { LogoutButton } from '@/components/auth/logout-button'
import { currentStudent } from '@/lib/mock-data'

const STAT = [
  { label: 'Level', value: currentStudent.level },
  { label: 'Total XP', value: currentStudent.xp.toLocaleString('id-ID') },
  { label: 'Streak', value: `${currentStudent.streak} hari` },
  { label: 'Peringkat', value: `#${currentStudent.rank}` },
]

export default function ProfilPage() {
  const [notif, setNotif] = useState(true)
  const [sound, setSound] = useState(true)
  const xpPct = Math.round((currentStudent.xp / currentStudent.xpToNext) * 100)

  return (
    <div className="space-y-8">
      <PageHeader
        title="Profil & Pengaturan"
        description="Kelola informasi akun dan preferensi belajarmu."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <FadeIn className="lg:col-span-1">
          <Card className="flex flex-col items-center gap-4 border-border p-6 text-center">
            <Avatar className="h-24 w-24 ring-4 ring-primary/15">
              <AvatarFallback className="bg-primary/10 text-2xl font-bold text-primary">
                AP
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-lg font-bold text-foreground">{currentStudent.name}</h2>
              <p className="text-sm text-muted-foreground">{currentStudent.className}</p>
            </div>
            <Badge className="bg-primary/10 text-primary hover:bg-primary/10">
              Level {currentStudent.level}
            </Badge>
            <div className="flex flex-col items-center gap-2 pt-2">
              <ProgressRing value={xpPct} size={96} label={`${xpPct}%`} sublabel="ke Lv 13" />
              <p className="text-xs text-muted-foreground">
                {currentStudent.xp.toLocaleString('id-ID')} / {currentStudent.xpToNext.toLocaleString('id-ID')} XP
              </p>
            </div>
          </Card>
        </FadeIn>

        <div className="space-y-6 lg:col-span-2">
          <FadeIn>
            <Card className="border-border p-6">
              <h3 className="text-base font-semibold text-foreground">Statistik</h3>
              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {STAT.map((s) => (
                  <div key={s.label} className="rounded-xl bg-muted/50 p-4 text-center">
                    <p className="font-heading text-2xl font-extrabold text-foreground">
                      {s.value}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">{s.label}</p>
                  </div>
                ))}
              </div>
            </Card>
          </FadeIn>

          <FadeIn>
            <Card className="border-border p-6">
              <h3 className="text-base font-semibold text-foreground">Informasi Akun</h3>
              <div className="mt-4 space-y-3">
                <InfoRow icon={Mail} label="Email" value="aisyah.putri@email.com" />
                <InfoRow icon={School} label="Sekolah" value="SMAN 1 Jakarta" />
                <InfoRow icon={GraduationCap} label="Kelas" value={currentStudent.className} />
              </div>
            </Card>
          </FadeIn>

          <FadeIn>
            <Card className="border-border p-6">
              <h3 className="text-base font-semibold text-foreground">Preferensi</h3>
              <div className="mt-4 space-y-1">
                <PrefRow icon={Bell} label="Notifikasi" desc="Pengingat misi & streak harian">
                  <Switch checked={notif} onCheckedChange={setNotif} />
                </PrefRow>
                <Separator />
                <PrefRow icon={Volume2} label="Efek Suara" desc="Suara saat menyelesaikan latihan">
                  <Switch checked={sound} onCheckedChange={setSound} />
                </PrefRow>
                <Separator />
                <PrefRow icon={Palette} label="Tema Tampilan" desc="Mode terang atau gelap">
                  <ThemeToggle />
                </PrefRow>
                <Separator />
                <PrefRow icon={Globe} label="Bahasa Antarmuka" desc="Bahasa Indonesia">
                  <Button variant="outline" size="sm">Ubah</Button>
                </PrefRow>
              </div>
            </Card>
          </FadeIn>

          <FadeIn className="flex justify-end">
            <LogoutButton />
          </FadeIn>
        </div>
      </div>
    </div>
  )
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border p-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  )
}

function PrefRow({
  icon: Icon,
  label,
  desc,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  desc: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <Icon className="h-4 w-4" />
        </span>
        <div>
          <Label className="text-sm font-medium text-foreground">{label}</Label>
          <p className="text-xs text-muted-foreground">{desc}</p>
        </div>
      </div>
      {children}
    </div>
  )
}
