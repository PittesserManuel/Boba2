'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { LOCATION_ID } from '@/lib/config/location'
import type { Member, PointTransaction, ActionResult } from '@/lib/types/database'

export async function getMember(memberId: string): Promise<ActionResult<Member>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('members')
    .select('*')
    .eq('id', memberId)
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function getMemberByAuthId(authUserId: string): Promise<ActionResult<Member>> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('members')
    .select('*')
    .eq('auth_user_id', authUserId)
    .eq('location_id', LOCATION_ID)
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function getAllMembers(): Promise<ActionResult<Member[]>> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('members')
    .select('*')
    .eq('location_id', LOCATION_ID)
    .order('created_at', { ascending: false })

  if (error) return { error: error.message }
  return { data: data ?? [] }
}

export async function searchMembers(query: string): Promise<ActionResult<Member[]>> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('members')
    .select('*')
    .eq('location_id', LOCATION_ID)
    .or(`username.ilike.%${query}%,display_name.ilike.%${query}%,email.ilike.%${query}%`)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) return { error: error.message }
  return { data: data ?? [] }
}

export async function updateMember(
  memberId: string,
  updates: { display_name?: string; phone?: string; birthday?: string; is_active?: boolean }
): Promise<ActionResult<Member>> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('members')
    .update(updates)
    .eq('id', memberId)
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function adjustPoints(
  memberId: string,
  points: number,
  description: string,
  type: 'manual' | 'bonus' | 'refund' = 'manual'
): Promise<ActionResult<{ member: Member; transaction: PointTransaction }>> {
  const supabase = createAdminClient()

  // Get current member
  const { data: member, error: memberError } = await supabase
    .from('members')
    .select('*')
    .eq('id', memberId)
    .single()

  if (memberError || !member) return { error: 'Mitglied nicht gefunden.' }

  const newCurrent = member.current_points + points
  if (newCurrent < 0) return { error: 'Nicht genügend Punkte.' }

  const newLifetime = points > 0 ? member.lifetime_points + points : member.lifetime_points

  // Determine tier
  let tier: 'bronze' | 'silver' | 'gold' = 'bronze'
  if (newLifetime >= 1500) tier = 'gold'
  else if (newLifetime >= 500) tier = 'silver'

  // Update member
  const { data: updatedMember, error: updateError } = await supabase
    .from('members')
    .update({
      current_points: newCurrent,
      lifetime_points: newLifetime,
      tier,
    })
    .eq('id', memberId)
    .select()
    .single()

  if (updateError) return { error: updateError.message }

  // Create transaction
  const { data: transaction, error: txError } = await supabase
    .from('point_transactions')
    .insert({
      member_id: memberId,
      type,
      points,
      description,
    })
    .select()
    .single()

  if (txError) return { error: txError.message }

  return { data: { member: updatedMember, transaction } }
}

export async function getPointTransactions(memberId: string): Promise<ActionResult<PointTransaction[]>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('point_transactions')
    .select('*')
    .eq('member_id', memberId)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) return { error: error.message }
  return { data: data ?? [] }
}
