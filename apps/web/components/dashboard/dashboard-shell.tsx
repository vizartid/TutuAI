'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Menu,
  PanelLeftClose,
  PanelLeft,
  Search,
  Bell,
  LogOut,
  Flame,
  Star,
} from 'lucide-react'
import { studentNav, teacherNav } from '@/lib/navigation'
import { Logo } from '@/components/logo'
import { SidebarNav } from '@/components/dashboard/sidebar-nav'
import { HardwareStatus } from '@/components/dashboard/hardware-status'
import { ThemeToggle } from '@/components/dashboard/theme-toggle'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { createClient } from '@/lib/supabase/client'
import { DEMO_SESSION_COOKIE } from '@/lib/demo-auth'
import { cn } from '@/lib/utils'

interface DashboardUser {
  name: string
  email: string
  initials: string
  meta: string
}

interface StudentStats {
  level: number
  xp: number
  streak: number
}

interface DashboardShellProps {
  role: 'student' | 'teacher'
  user: DashboardUser
  studentStats?: StudentStats
  children: React.ReactNode
}

export function DashboardShell({
  role,
  user,
  studentStats,
  children,
}: DashboardShellProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [isDemo, setIsDemo] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const nav = role === 'student' ? studentNav : teacherNav

  useEffect(() => {
    setIsDemo(document.cookie.includes('tuturai_demo_session='))
  }, [])

  async function handleLogout() {
    // Always clear demo cookie first
    document.cookie = `${DEMO_SESSION_COOKIE}=; path=/; max-age=0; SameSite=Lax`
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
    } catch {
      // ignore if Supabase unreachable
    }
    router.push('/auth/login')
    router.refresh()
  }

  // Bottom nav for students on mobile (first 5 items)
  const bottomItems = role === 'student' ? nav.slice(0, 5) : []

  return (
    <div className="min-h-screen bg-secondary/40">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-sidebar-border bg-sidebar transition-all duration-300 lg:flex',
          collapsed ? 'w-[76px]' : 'w-64',
        )}
      >
        <div
          className={cn(
            'flex h-16 items-center border-b border-sidebar-border px-5',
            collapsed && 'justify-center px-0',
          )}
        >
          <Link href={role === 'student' ? '/siswa' : '/guru'}>
            {collapsed ? (
              <Logo showText={false} />
            ) : (
              <Logo />
            )}
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto py-4">
          <SidebarNav items={nav} collapsed={collapsed} />
        </div>
        <div className="border-t border-sidebar-border p-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed((c) => !c)}
            className={cn(
              'w-full gap-2 text-muted-foreground',
              collapsed && 'justify-center px-0',
            )}
          >
            {collapsed ? (
              <PanelLeft className="h-4 w-4" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4" />
                <span>Ciutkan</span>
              </>
            )}
          </Button>
        </div>
      </aside>

      {/* Main column */}
      <div
        className={cn(
          'flex min-h-screen flex-col transition-all duration-300',
          collapsed ? 'lg:pl-[76px]' : 'lg:pl-64',
        )}
      >
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-border bg-background/80 px-4 backdrop-blur-md sm:px-6">
          {/* Mobile menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Buka menu"
                />
              }
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <SheetTitle className="sr-only">Menu navigasi</SheetTitle>
              <div className="flex h-16 items-center border-b border-sidebar-border px-5">
                <Logo />
              </div>
              <div className="py-4">
                <SidebarNav items={nav} onNavigate={() => setMobileOpen(false)} />
              </div>
            </SheetContent>
          </Sheet>

          {/* Search */}
          <div className="relative hidden max-w-xs flex-1 sm:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              placeholder="Cari..."
              className="h-9 w-full rounded-lg border border-border bg-secondary/60 pl-9 pr-3 text-sm outline-none ring-ring placeholder:text-muted-foreground focus:ring-2"
            />
          </div>

          <div className="flex flex-1 items-center justify-end gap-1.5 sm:gap-2">
            {/* Demo mode badge */}
            {isDemo && (
              <span className="hidden rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400 sm:inline-flex">
                Mode Demo
              </span>
            )}
            {/* Student gamification chips */}
            {studentStats && (
              <div className="mr-1 hidden items-center gap-2 md:flex">
                <span className="flex items-center gap-1.5 rounded-lg bg-brand/15 px-2.5 py-1.5 text-xs font-bold text-brand-foreground">
                  <Star className="h-3.5 w-3.5 text-brand" />
                  Lv {studentStats.level}
                </span>
                <span className="flex items-center gap-1.5 rounded-lg bg-secondary px-2.5 py-1.5 text-xs font-bold text-foreground">
                  {studentStats.xp.toLocaleString('id-ID')} XP
                </span>
                <span className="flex items-center gap-1.5 rounded-lg bg-destructive/10 px-2.5 py-1.5 text-xs font-bold text-foreground">
                  <Flame className="h-3.5 w-3.5 text-destructive" />
                  {studentStats.streak}
                </span>
              </div>
            )}

            <HardwareStatus />

            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifikasi"
              className="relative text-muted-foreground"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-destructive" />
            </Button>

            <ThemeToggle />

            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="Menu profil"
                className="flex items-center gap-2 rounded-full outline-none ring-ring focus-visible:ring-2"
              >
                <Avatar className="h-9 w-9 border border-border">
                  <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                    {user.initials}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>
                    <p className="text-sm font-semibold text-foreground">
                      {user.name}
                    </p>
                    <p className="text-xs font-normal text-muted-foreground">
                      {user.meta}
                    </p>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem className="cursor-pointer p-0">
                    <Link
                      href={role === 'student' ? '/siswa/profil' : '/guru/pengaturan'}
                      className="flex w-full items-center px-1.5 py-1"
                    >
                      Profil &amp; Pengaturan
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="cursor-pointer"
                    variant="destructive"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Keluar
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-8">
          {children}
        </main>
      </div>

      {/* Mobile bottom nav (students) */}
      {bottomItems.length > 0 && (
        <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-border bg-background/95 px-2 py-1.5 backdrop-blur-md lg:hidden">
          {bottomItems.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== '/siswa' && pathname.startsWith(item.href))
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex flex-1 flex-col items-center gap-1 rounded-lg py-1.5 text-[10px] font-medium transition-colors',
                  active ? 'text-primary' : 'text-muted-foreground',
                )}
              >
                <Icon className="h-5 w-5" />
                <span className="max-w-full truncate">
                  {item.label.split(' ')[0]}
                </span>
              </Link>
            )
          })}
        </nav>
      )}
    </div>
  )
}
