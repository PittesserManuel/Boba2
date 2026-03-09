'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export function useAuthGuard(redirectTo: string = '/signin') {
  const router = useRouter()

  useEffect(() => {
    const supabase = createClient()

    async function checkAuth() {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        router.replace(redirectTo)
      }
    }

    checkAuth()
  }, [router, redirectTo])
}
