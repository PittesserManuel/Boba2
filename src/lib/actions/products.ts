'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import type { Product, ProductInsert, ProductUpdate, ActionResult } from '@/lib/types/database'

const LOC = () => process.env.NEXT_PUBLIC_LOCATION_ID!

export async function getProducts(): Promise<ActionResult<Product[]>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select('*, category:categories(*)')
    .eq('location_id', LOC())
    .eq('is_visible', true)
    .eq('is_available', true)
    .order('sort_order')

  if (error) return { error: error.message }
  return { data: data ?? [] }
}

export async function getProductsByCategory(categorySlug: string): Promise<ActionResult<Product[]>> {
  const supabase = await createClient()

  // First get category id
  const { data: category } = await supabase
    .from('categories')
    .select('id')
    .eq('location_id', LOC())
    .eq('slug', categorySlug)
    .single()

  if (!category) return { error: 'Kategorie nicht gefunden.' }

  const { data, error } = await supabase
    .from('products')
    .select('*, category:categories(*)')
    .eq('category_id', category.id)
    .eq('is_visible', true)
    .eq('is_available', true)
    .order('sort_order')

  if (error) return { error: error.message }
  return { data: data ?? [] }
}

export async function getProduct(id: string): Promise<ActionResult<Product>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select('*, category:categories(*)')
    .eq('id', id)
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function getAllProducts(): Promise<ActionResult<Product[]>> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('products')
    .select('*, category:categories(*)')
    .eq('location_id', LOC())
    .order('sort_order')

  if (error) return { error: error.message }
  return { data: data ?? [] }
}

export async function createProduct(input: Omit<ProductInsert, 'location_id'>): Promise<ActionResult<Product>> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('products')
    .insert({ ...input, location_id: LOC() })
    .select('*, category:categories(*)')
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function updateProduct(id: string, updates: ProductUpdate): Promise<ActionResult<Product>> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('products')
    .update(updates)
    .eq('id', id)
    .select('*, category:categories(*)')
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function deleteProduct(id: string): Promise<ActionResult<null>> {
  const admin = createAdminClient()
  const { error } = await admin
    .from('products')
    .delete()
    .eq('id', id)

  if (error) return { error: error.message }
  return { data: null }
}
