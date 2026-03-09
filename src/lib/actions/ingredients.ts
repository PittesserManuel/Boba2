'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import type { Ingredient, IngredientInsert, IngredientUpdate, ActionResult } from '@/lib/types/database'

const LOC = () => process.env.NEXT_PUBLIC_LOCATION_ID!

export async function getIngredients(): Promise<ActionResult<Ingredient[]>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('ingredients')
    .select('*')
    .eq('location_id', LOC())
    .eq('is_available', true)
    .order('sort_order')

  if (error) return { error: error.message }
  return { data: data ?? [] }
}

export async function getAllIngredients(): Promise<ActionResult<Ingredient[]>> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('ingredients')
    .select('*')
    .eq('location_id', LOC())
    .order('sort_order')

  if (error) return { error: error.message }
  return { data: data ?? [] }
}

export async function getIngredient(id: string): Promise<ActionResult<Ingredient>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('ingredients')
    .select('*')
    .eq('id', id)
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function createIngredient(input: Omit<IngredientInsert, 'location_id'>): Promise<ActionResult<Ingredient>> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('ingredients')
    .insert({ ...input, location_id: LOC() })
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function updateIngredient(id: string, updates: IngredientUpdate): Promise<ActionResult<Ingredient>> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('ingredients')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function deleteIngredient(id: string): Promise<ActionResult<null>> {
  const admin = createAdminClient()
  const { error } = await admin
    .from('ingredients')
    .delete()
    .eq('id', id)

  if (error) return { error: error.message }
  return { data: null }
}
