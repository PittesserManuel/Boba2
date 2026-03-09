import { create } from 'zustand'
import type { Profile, Member } from '@/lib/types/database'
import { getSession, getMemberData, loginMember, registerMember, logout as logoutAction } from '@/lib/actions/auth'

interface MemberState {
  profile: Profile | null
  member: Member | null
  isLoading: boolean
  isInitialized: boolean

  initialize: () => Promise<void>
  login: (username: string, password: string) => Promise<{ error?: string }>
  register: (username: string, password: string, name: string) => Promise<{ error?: string }>
  logout: () => Promise<void>
  refreshMember: () => Promise<void>
  isLoggedIn: () => boolean
}

export const useMemberStore = create<MemberState>((set, get) => ({
  profile: null,
  member: null,
  isLoading: true,
  isInitialized: false,

  initialize: async () => {
    if (get().isInitialized) return
    set({ isLoading: true })

    const profile = await getSession()
    let member: Member | null = null

    if (profile?.role === 'customer') {
      member = await getMemberData()
    }

    set({ profile, member, isLoading: false, isInitialized: true })
  },

  login: async (username, password) => {
    const result = await loginMember(username, password)
    if ('error' in result) return { error: result.error }

    const profile = await getSession()
    const member = await getMemberData()
    set({ profile, member })
    return {}
  },

  register: async (username, password, name) => {
    const result = await registerMember(username, password, name)
    if ('error' in result) return { error: result.error }

    const profile = await getSession()
    const member = await getMemberData()
    set({ profile, member })
    return {}
  },

  logout: async () => {
    set({ profile: null, member: null, isInitialized: false })
    await logoutAction()
  },

  refreshMember: async () => {
    const member = await getMemberData()
    set({ member })
  },

  isLoggedIn: () => get().profile !== null,
}))
