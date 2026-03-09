'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import type { AuthResult, Profile, Member } from '@/lib/types/database'
import { WELCOME_BONUS_POINTS } from '@/lib/utils/constants'

const LOC = () => process.env.NEXT_PUBLIC_LOCATION_ID!

// ============================================================
// Helpers
// ============================================================

async function getEmailByUsername(username: string): Promise<string | null> {
  const admin = createAdminClient()
  const { data } = await admin
    .from('profiles')
    .select('email')
    .eq('username', username.toLowerCase().trim())
    .single()
  return data?.email ?? null
}

// ============================================================
// Customer Auth
// ============================================================

export async function registerMember(
  username: string,
  password: string,
  displayName: string
): Promise<AuthResult> {
  const clean = username.toLowerCase().trim()

  // Check if username is taken
  const existing = await getEmailByUsername(clean)
  if (existing) return { error: 'Dieser Benutzername ist bereits vergeben.' }

  const admin = createAdminClient()
  const email = `${clean}@bobatea.local`

  // Create auth user
  const { data: authData, error: authError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })

  if (authError || !authData.user) {
    return { error: authError?.message ?? 'Registrierung fehlgeschlagen.' }
  }

  const userId = authData.user.id

  // Create profile
  const { error: profileError } = await admin.from('profiles').insert({
    id: userId,
    email,
    username: clean,
    display_name: displayName.trim(),
    role: 'customer',
    location_id: LOC(),
  })

  if (profileError) {
    await admin.auth.admin.deleteUser(userId)
    return { error: 'Profil konnte nicht erstellt werden.' }
  }

  // Create member with welcome bonus
  const { data: memberData, error: memberError } = await admin
    .from('members')
    .insert({
      auth_user_id: userId,
      location_id: LOC(),
      username: clean,
      display_name: displayName.trim(),
      email,
      current_points: WELCOME_BONUS_POINTS,
      lifetime_points: WELCOME_BONUS_POINTS,
    })
    .select('id')
    .single()

  if (memberError || !memberData) {
    return { error: 'Mitgliedskonto konnte nicht erstellt werden.' }
  }

  // Log welcome bonus
  await admin.from('point_transactions').insert({
    member_id: memberData.id,
    type: 'bonus',
    points: WELCOME_BONUS_POINTS,
    description: 'Willkommensbonus',
  })

  // Sign in the new user
  const supabase = await createClient()
  await supabase.auth.signInWithPassword({ email, password })

  return { success: true }
}

export async function loginMember(
  username: string,
  password: string
): Promise<AuthResult> {
  const email = await getEmailByUsername(username)
  if (!email) return { error: 'Benutzername nicht gefunden.' }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) return { error: 'Falsches Passwort.' }
  return { success: true }
}

// ============================================================
// Staff Auth
// ============================================================

export async function loginStaff(
  email: string,
  password: string
): Promise<AuthResult> {
  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) return { error: 'Login fehlgeschlagen.' }

  // Verify role
  const admin = createAdminClient()
  const { data: profile } = await admin
    .from('profiles')
    .select('role')
    .eq('email', email)
    .single()

  if (!profile || !['admin', 'worker'].includes(profile.role)) {
    await supabase.auth.signOut()
    return { error: 'Kein Zugriff. Nur für Mitarbeiter.' }
  }

  return { success: true }
}

// ============================================================
// Session
// ============================================================

export async function getSession(): Promise<Profile | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const admin = createAdminClient()
  const { data } = await admin
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return data ?? null
}

export async function getMemberData(): Promise<Member | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const admin = createAdminClient()
  const { data } = await admin
    .from('members')
    .select('*')
    .eq('auth_user_id', user.id)
    .eq('location_id', LOC())
    .single()

  return data ?? null
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/')
}
