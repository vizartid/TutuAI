'use client'

import { useState } from 'react'
import {
  Cpu,
  Wifi,
  WifiOff,
  Battery,
  BatteryLow,
  RefreshCw,
  Signal,
  Plus,
  CircleDot,
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/dashboard/page-header'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { FadeIn, FadeInStagger, FadeInItem } from '@/components/dashboard/fade-in'
import { devices } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

const STATUS_META = {
  online: { label: 'Online', color: 'text-[var(--chart-3)]', dot: 'bg-[var(--chart-3)]', icon: Wifi },
  busy: { label: 'Sinkron', color: 'text-[var(--chart-4)]', dot: 'bg-[var(--chart-4)]', icon: RefreshCw },
  offline: { label: 'Offline', color: 'text-muted-foreground', dot: 'bg-muted-foreground', icon: WifiOff },
} as const

export default function DevicesPage() {
  const [syncing, setSyncing] = useState<string | null>(null)
  const online = devices.filter((d) => d.status !== 'offline').length
  const lowBattery = devices.filter((d) => d.battery < 20).length
  const avgBattery = Math.round(
    devices.reduce((a, d) => a + d.battery, 0) / devices.length,
  )

  function handleSync(id: string) {
    setSyncing(id)
    setTimeout(() => setSyncing(null), 1800)
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Perangkat TuturAI"
        description="Pantau dan kelola perangkat speaking berbasis ESP32 milik siswa."
      >
        <Button size="sm" className="gap-2">
          <Plus className="h-4 w-4" />
          Daftarkan Perangkat
        </Button>
      </PageHeader>

      <FadeInStagger className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <FadeInItem>
          <KpiCard label="Total Perangkat" value={devices.length} icon={Cpu} tone="primary" />
        </FadeInItem>
        <FadeInItem>
          <KpiCard label="Terhubung" value={online} icon={Wifi} tone="success" />
        </FadeInItem>
        <FadeInItem>
          <KpiCard label="Baterai Rendah" value={lowBattery} icon={BatteryLow} tone="destructive" />
        </FadeInItem>
        <FadeInItem>
          <KpiCard label="Rata-rata Baterai" value={avgBattery} suffix="%" icon={Battery} tone="accent" />
        </FadeInItem>
      </FadeInStagger>

      <FadeInStagger className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {devices.map((d) => {
          const meta = STATUS_META[d.status]
          const StatusIcon = meta.icon
          const isSyncing = syncing === d.id
          return (
            <FadeInItem key={d.id}>
              <Card className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                      <Cpu className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-mono text-sm font-semibold text-foreground">
                        {d.code}
                      </p>
                      <p className="text-xs text-muted-foreground">{d.student}</p>
                    </div>
                  </div>
                  <Badge
                    variant="secondary"
                    className={cn('gap-1.5', meta.color)}
                  >
                    <span className="relative flex h-2 w-2">
                      {d.status === 'online' && (
                        <span className={cn('absolute inline-flex h-full w-full animate-ping rounded-full opacity-60', meta.dot)} />
                      )}
                      <span className={cn('relative inline-flex h-2 w-2 rounded-full', meta.dot)} />
                    </span>
                    {meta.label}
                  </Badge>
                </div>

                <div className="mt-5 space-y-3">
                  {/* Battery */}
                  <div className="flex items-center gap-3">
                    <Battery className="h-4 w-4 text-muted-foreground" />
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className={cn(
                          'h-full rounded-full',
                          d.battery < 20
                            ? 'bg-destructive'
                            : d.battery < 50
                              ? 'bg-[var(--chart-4)]'
                              : 'bg-[var(--chart-3)]',
                        )}
                        style={{ width: `${d.battery}%` }}
                      />
                    </div>
                    <span className="w-10 text-right text-xs font-medium text-foreground">
                      {d.battery}%
                    </span>
                  </div>
                  {/* Signal */}
                  <div className="flex items-center gap-3">
                    <Signal className="h-4 w-4 text-muted-foreground" />
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${d.signal}%` }}
                      />
                    </div>
                    <span className="w-10 text-right text-xs font-medium text-foreground">
                      {d.signal > 0 ? `${d.signal}%` : '—'}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                  <div className="text-xs text-muted-foreground">
                    <p className="flex items-center gap-1">
                      <CircleDot className="h-3 w-3" />
                      Firmware {d.firmware}
                    </p>
                    <p className="mt-0.5">Sinkron: {d.lastSync}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5"
                    disabled={d.status === 'offline' || isSyncing}
                    onClick={() => handleSync(d.id)}
                  >
                    <RefreshCw className={cn('h-3.5 w-3.5', isSyncing && 'animate-spin')} />
                    {isSyncing ? 'Sinkron…' : 'Sinkron'}
                  </Button>
                </div>
              </Card>
            </FadeInItem>
          )
        })}
      </FadeInStagger>
    </div>
  )
}
