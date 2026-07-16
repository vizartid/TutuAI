'use client'

import { useState } from 'react'
import { Cpu, Battery, RefreshCw, Wifi, CircleDot } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function HardwareStatus() {
  const [syncing, setSyncing] = useState(false)
  const [lastSync, setLastSync] = useState('2 menit lalu')
  const online = true
  const battery = 87

  function handleSync() {
    setSyncing(true)
    // Placeholder for POST /api/device/sync
    setTimeout(() => {
      setSyncing(false)
      setLastSync('baru saja')
    }, 1600)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            className="h-9 gap-2 border-border px-2.5 sm:px-3"
            aria-label="Status perangkat"
          />
        }
      >
        <span className="relative flex h-2 w-2">
            <span
              className={cn(
                'absolute inline-flex h-full w-full rounded-full opacity-75',
                online ? 'animate-ping bg-success' : 'bg-muted-foreground',
              )}
            />
            <span
              className={cn(
                'relative inline-flex h-2 w-2 rounded-full',
                online ? 'bg-success' : 'bg-muted-foreground',
              )}
            />
          </span>
          <Cpu className="h-4 w-4 text-muted-foreground" />
          <span className="hidden text-xs font-semibold sm:inline">
            {online ? 'Terhubung' : 'Offline'}
          </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 p-0">
        <div className="border-b border-border p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Cpu className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">
                TuturAI Console
              </p>
              <p className="font-mono text-xs text-muted-foreground">
                TTR-A1F3 • ESP32-S3
              </p>
            </div>
          </div>
        </div>
        <div className="space-y-3 p-4 text-sm">
          <Row
            icon={<CircleDot className="h-4 w-4 text-success" />}
            label="Status"
            value={online ? 'Online' : 'Offline'}
            valueClass="text-success"
          />
          <Row
            icon={<Battery className="h-4 w-4 text-muted-foreground" />}
            label="Baterai"
            value={`${battery}%`}
          />
          <Row
            icon={<Wifi className="h-4 w-4 text-muted-foreground" />}
            label="Sinyal"
            value="Kuat"
          />
          <Row
            icon={<RefreshCw className="h-4 w-4 text-muted-foreground" />}
            label="Sinkron terakhir"
            value={lastSync}
          />
        </div>
        <div className="border-t border-border p-3">
          <Button
            onClick={handleSync}
            disabled={syncing}
            className="w-full gap-2"
            size="sm"
          >
            <RefreshCw className={cn('h-4 w-4', syncing && 'animate-spin')} />
            {syncing ? 'Menyinkronkan...' : 'Sinkron Sekarang'}
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function Row({
  icon,
  label,
  value,
  valueClass,
}: {
  icon: React.ReactNode
  label: string
  value: string
  valueClass?: string
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-muted-foreground">
        {icon}
        {label}
      </span>
      <span className={cn('font-semibold text-foreground', valueClass)}>
        {value}
      </span>
    </div>
  )
}
