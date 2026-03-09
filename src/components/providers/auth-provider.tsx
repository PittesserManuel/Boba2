'use client'

import { useEffect } from 'react'
import { useMemberStore } from '@/lib/store/member-store'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const initialize = useMemberStore((s) => s.initialize)

  useEffect(() => {
    initialize()
  }, [initialize])

  return <>{children}</>
}
