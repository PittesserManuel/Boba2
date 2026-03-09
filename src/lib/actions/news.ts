'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { LOCATION_ID } from '@/lib/config/location'
import type { NewsItem, ActionResult } from '@/lib/types/database'

export async function getAllNews(): Promise<ActionResult<NewsItem[]>> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('news')
    .select('*')
    .eq('location_id', LOCATION_ID)
    .order('created_at', { ascending: false })

  if (error) return { error: error.message }
  return { data: data ?? [] }
}

export async function createNews(
  news: Omit<NewsItem, 'id' | 'location_id' | 'created_at' | 'updated_at'>
): Promise<ActionResult<NewsItem>> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('news')
    .insert({ ...news, location_id: LOCATION_ID })
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function updateNews(
  id: string,
  updates: Partial<Omit<NewsItem, 'id' | 'location_id' | 'created_at' | 'updated_at'>>
): Promise<ActionResult<NewsItem>> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('news')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function deleteNews(id: string): Promise<ActionResult<null>> {
  const supabase = createAdminClient()
  const { error } = await supabase.from('news').delete().eq('id', id)
  if (error) return { error: error.message }
  return { data: null }
}
