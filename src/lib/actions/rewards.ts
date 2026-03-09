'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { LOCATION_ID } from '@/lib/config/location'
import type { Reward, RedeemedReward, ActionResult } from '@/lib/types/database'

export async function getRewards(): Promise<ActionResult<Reward[]>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('rewards')
    .select('*')
    .eq('location_id', LOCATION_ID)
    .eq('is_active', true)
    .order('sort_order')

  if (error) return { error: error.message }
  return { data: data ?? [] }
}

export async function getAllRewards(): Promise<ActionResult<Reward[]>> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('rewards')
    .select('*')
    .eq('location_id', LOCATION_ID)
    .order('sort_order')

  if (error) return { error: error.message }
  return { data: data ?? [] }
}

export async function createReward(
  reward: Omit<Reward, 'id' | 'location_id' | 'created_at' | 'updated_at'>
): Promise<ActionResult<Reward>> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('rewards')
    .insert({ ...reward, location_id: LOCATION_ID })
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function updateReward(
  id: string,
  updates: Partial<Omit<Reward, 'id' | 'location_id' | 'created_at' | 'updated_at'>>
): Promise<ActionResult<Reward>> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('rewards')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function deleteReward(id: string): Promise<ActionResult<null>> {
  const supabase = createAdminClient()
  const { error } = await supabase
    .from('rewards')
    .delete()
    .eq('id', id)

  if (error) return { error: error.message }
  return { data: null }
}

export async function redeemReward(
  memberId: string,
  rewardId: string
): Promise<ActionResult<RedeemedReward>> {
  const supabase = createAdminClient()

  // Get reward
  const { data: reward, error: rewardError } = await supabase
    .from('rewards')
    .select('*')
    .eq('id', rewardId)
    .single()

  if (rewardError || !reward) return { error: 'Prämie nicht gefunden.' }
  if (!reward.is_active) return { error: 'Diese Prämie ist nicht mehr verfügbar.' }

  // Get member
  const { data: member, error: memberError } = await supabase
    .from('members')
    .select('*')
    .eq('id', memberId)
    .single()

  if (memberError || !member) return { error: 'Mitglied nicht gefunden.' }
  if (member.current_points < reward.points_cost) return { error: 'Nicht genügend Punkte.' }

  // Deduct points
  const { error: pointsError } = await supabase
    .from('members')
    .update({ current_points: member.current_points - reward.points_cost })
    .eq('id', memberId)

  if (pointsError) return { error: pointsError.message }

  // Create point transaction
  await supabase.from('point_transactions').insert({
    member_id: memberId,
    type: 'redeemed',
    points: -reward.points_cost,
    description: `Prämie eingelöst: ${reward.name}`,
  })

  // Create redeemed reward (expires in 30 days)
  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + 30)

  const { data: redeemed, error: redeemError } = await supabase
    .from('redeemed_rewards')
    .insert({
      member_id: memberId,
      reward_id: rewardId,
      reward_name: reward.name,
      points_spent: reward.points_cost,
      expires_at: expiresAt.toISOString(),
    })
    .select()
    .single()

  if (redeemError) return { error: redeemError.message }
  return { data: redeemed }
}

export async function getRedeemedRewards(memberId: string): Promise<ActionResult<RedeemedReward[]>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('redeemed_rewards')
    .select('*')
    .eq('member_id', memberId)
    .order('created_at', { ascending: false })

  if (error) return { error: error.message }
  return { data: data ?? [] }
}
