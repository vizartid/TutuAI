'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { DEMO_SESSION_COOKIE } from '@/lib/demo-auth'
import { Button } from '@/components/ui/button'
import { LogOut } from 'lucide-react'

export function LogoutButton() {
  const router = useRouter()

  async function handleLogout() {
    // Clear demo cookie regardless of mode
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

  return (
    <Button variant="ghost" size="sm" onClick={handleLogout}>
      <LogOut className="h-4 w-4" />
      Keluar
    </Button>
  )
}
