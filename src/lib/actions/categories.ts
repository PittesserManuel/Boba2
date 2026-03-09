'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import type { Category, CategoryInsert, CategoryUpdate, ActionResult } from '@/lib/types/database'

const LOC = () => process.env.NEXT_PUBLIC_LOCATION_ID!

export async function getCategories(): Promise<ActionResult<Category[]>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('location_id', LOC())
    .eq('is_visible', true)
    .order('sort_order')

  if (error) return { error: error.message }
  return { data: data ?? [] }
}

export async function getAllCategories(): Promise<ActionResult<Category[]>> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('categories')
    .select('*')
    .eq('location_id', LOC())
    .order('sort_order')

  if (error) return { error: error.message }
  return { data: data ?? [] }
}

export async function getCategory(id: string): Promise<ActionResult<Category>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('id', id)
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function getCategoryBySlug(slug: string): Promise<ActionResult<Category>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('location_id', LOC())
    .eq('slug', slug)
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function createCategory(input: Omit<CategoryInsert, 'location_id'>): Promise<ActionResult<Category>> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('categories')
    .insert({ ...input, location_id: LOC() })
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function updateCategory(id: string, updates: CategoryUpdate): Promise<ActionResult<Category>> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('categories')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function deleteCategory(id: string): Promise<ActionResult<null>> {
  const admin = createAdminClient()
  const { error } = await admin
    .from('categories')
    .delete()
    .eq('id', id)

  if (error) return { error: error.message }
  return { data: null }
}
