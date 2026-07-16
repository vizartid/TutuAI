'use client'

import { useState } from 'react'
import { User, Bell, Shield, Palette, School, Save } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { PageHeader } from '@/components/dashboard/page-header'
import { FadeIn } from '@/components/dashboard/fade-in'

function SettingRow({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  )
}

export default function SettingsPage() {
  const [notif, setNotif] = useState({
    submissions: true,
    lowScore: true,
    weekly: false,
    device: true,
  })

  return (
    <div className="space-y-8">
      <PageHeader
        title="Pengaturan"
        description="Kelola profil, preferensi notifikasi, dan konfigurasi kelas."
      >
        <Button size="sm" className="gap-2">
          <Save className="h-4 w-4" />
          Simpan Perubahan
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Profile */}
        <FadeIn className="lg:col-span-2">
          <Card className="p-6">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-primary" />
              <h3 className="font-heading text-base font-semibold text-foreground">
                Profil Guru
              </h3>
            </div>
            <Separator className="my-5" />
            <div className="flex flex-col gap-6 sm:flex-row">
              <div className="flex flex-col items-center gap-3">
                <Avatar className="h-24 w-24">
                  <AvatarFallback className="bg-primary/10 text-2xl font-bold text-primary">
                    HW
                  </AvatarFallback>
                </Avatar>
                <Button variant="outline" size="sm">
                  Ubah Foto
                </Button>
              </div>
              <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Nama Lengkap</Label>
                  <Input id="name" defaultValue="Hendra Wijaya" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nip">NIP</Label>
                  <Input id="nip" defaultValue="198501012010011001" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" defaultValue="demo.guru@tuturai.id" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">Mata Pelajaran</Label>
                  <Input id="subject" defaultValue="Bahasa Inggris" />
                </div>
              </div>
            </div>
          </Card>
        </FadeIn>

        {/* School */}
        <FadeIn>
          <Card className="p-6">
            <div className="flex items-center gap-2">
              <School className="h-4 w-4 text-primary" />
              <h3 className="font-heading text-base font-semibold text-foreground">
                Sekolah
              </h3>
            </div>
            <Separator className="my-5" />
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="school">Nama Sekolah</Label>
                <Input id="school" defaultValue="SMAN 1 Jakarta" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">Kota / Kabupaten</Label>
                <Input id="city" defaultValue="Jakarta Pusat" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="year">Tahun Ajaran</Label>
                <Input id="year" defaultValue="2025/2026" />
              </div>
            </div>
          </Card>
        </FadeIn>

        {/* Notifications */}
        <FadeIn className="lg:col-span-2">
          <Card className="p-6">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-primary" />
              <h3 className="font-heading text-base font-semibold text-foreground">
                Notifikasi
              </h3>
            </div>
            <Separator className="my-3" />
            <SettingRow
              title="Submission Baru"
              description="Beri tahu saat siswa mengirim rekaman speaking untuk dinilai"
            >
              <Switch
                checked={notif.submissions}
                onCheckedChange={(v) => setNotif((n) => ({ ...n, submissions: v }))}
              />
            </SettingRow>
            <Separator />
            <SettingRow
              title="Skor Rendah"
              description="Peringatan saat skor siswa turun di bawah ambang batas"
            >
              <Switch
                checked={notif.lowScore}
                onCheckedChange={(v) => setNotif((n) => ({ ...n, lowScore: v }))}
              />
            </SettingRow>
            <Separator />
            <SettingRow
              title="Rangkuman Mingguan"
              description="Email ringkasan performa kelas setiap Senin pagi"
            >
              <Switch
                checked={notif.weekly}
                onCheckedChange={(v) => setNotif((n) => ({ ...n, weekly: v }))}
              />
            </SettingRow>
            <Separator />
            <SettingRow
              title="Status Perangkat"
              description="Pemberitahuan saat perangkat offline atau baterai rendah"
            >
              <Switch
                checked={notif.device}
                onCheckedChange={(v) => setNotif((n) => ({ ...n, device: v }))}
              />
            </SettingRow>
          </Card>
        </FadeIn>

        {/* Security & Appearance */}
        <FadeIn>
          <Card className="p-6">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              <h3 className="font-heading text-base font-semibold text-foreground">
                Keamanan
              </h3>
            </div>
            <Separator className="my-5" />
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="pw">Kata Sandi Baru</Label>
                <Input id="pw" type="password" placeholder="••••••••" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pw2">Konfirmasi Kata Sandi</Label>
                <Input id="pw2" type="password" placeholder="••••••••" />
              </div>
              <Button variant="outline" className="w-full">
                Perbarui Kata Sandi
              </Button>
            </div>
            <Separator className="my-5" />
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-primary" />
              <h3 className="font-heading text-sm font-semibold text-foreground">
                Tampilan
              </h3>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Gunakan tombol tema di bilah atas untuk beralih mode terang/gelap.
            </p>
          </Card>
        </FadeIn>
      </div>
    </div>
  )
}
