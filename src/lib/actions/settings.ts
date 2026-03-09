'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { LOCATION_ID } from '@/lib/config/location'
import type { Location, ActionResult } from '@/lib/types/database'

export async function getLocationSettings(): Promise<ActionResult<Location>> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('locations')
    .select('*')
    .eq('id', LOCATION_ID)
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function updateLocationSettings(
  updates: Partial<Omit<Location, 'id' | 'created_at' | 'updated_at'>>
): Promise<ActionResult<Location>> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('locations')
    .update(updates)
    .eq('id', LOCATION_ID)
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}
