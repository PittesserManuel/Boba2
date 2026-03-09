'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { LOCATION_ID } from '@/lib/config/location'
import type { Coupon, ActionResult } from '@/lib/types/database'

export async function validateCoupon(code: string): Promise<ActionResult<Coupon>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('coupons')
    .select('*')
    .eq('code', code.toUpperCase())
    .eq('location_id', LOCATION_ID)
    .eq('is_active', true)
    .single()

  if (error || !data) return { error: 'Ungültiger Gutscheincode.' }
  if (data.max_uses > 0 && data.current_uses >= data.max_uses) return { error: 'Gutschein wurde bereits eingelöst.' }
  if (new Date(data.valid_until) < new Date()) return { error: 'Gutschein ist abgelaufen.' }

  return { data }
}

export async function getAllCoupons(): Promise<ActionResult<Coupon[]>> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('coupons')
    .select('*')
    .eq('location_id', LOCATION_ID)
    .order('created_at', { ascending: false })

  if (error) return { error: error.message }
  return { data: data ?? [] }
}

export async function createCoupon(
  coupon: Omit<Coupon, 'id' | 'location_id' | 'current_uses' | 'created_at'>
): Promise<ActionResult<Coupon>> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('coupons')
    .insert({ ...coupon, location_id: LOCATION_ID, code: coupon.code.toUpperCase() })
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function updateCoupon(
  id: string,
  updates: Partial<Omit<Coupon, 'id' | 'location_id' | 'created_at'>>
): Promise<ActionResult<Coupon>> {
  const supabase = createAdminClient()
  if (updates.code) updates.code = updates.code.toUpperCase()
  const { data, error } = await supabase
    .from('coupons')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function deleteCoupon(id: string): Promise<ActionResult<null>> {
  const supabase = createAdminClient()
  const { error } = await supabase.from('coupons').delete().eq('id', id)
  if (error) return { error: error.message }
  return { data: null }
}
