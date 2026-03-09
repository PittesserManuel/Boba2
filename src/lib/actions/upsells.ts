'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { LOCATION_ID } from '@/lib/config/location'
import type { Upsell, ActionResult } from '@/lib/types/database'

export async function getAllUpsells(): Promise<ActionResult<Upsell[]>> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('upsells')
    .select('*')
    .eq('location_id', LOCATION_ID)
    .order('sort_order')

  if (error) return { error: error.message }
  return { data: data ?? [] }
}

export async function createUpsell(
  upsell: Omit<Upsell, 'id' | 'location_id' | 'created_at'>
): Promise<ActionResult<Upsell>> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('upsells')
    .insert({ ...upsell, location_id: LOCATION_ID })
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function updateUpsell(
  id: string,
  updates: Partial<Omit<Upsell, 'id' | 'location_id' | 'created_at'>>
): Promise<ActionResult<Upsell>> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('upsells')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function deleteUpsell(id: string): Promise<ActionResult<null>> {
  const supabase = createAdminClient()
  const { error } = await supabase.from('upsells').delete().eq('id', id)
  if (error) return { error: error.message }
  return { data: null }
}
