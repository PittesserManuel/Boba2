'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { LOCATION_ID } from '@/lib/config/location'
import type { ActionResult } from '@/lib/types/database'

interface DashboardStats {
  todayOrders: number
  todayRevenue: number
  activeMembers: number
  openOrders: number
}

interface RevenueDataPoint {
  label: string
  value: number
}

interface TopProduct {
  name: string
  count: number
  revenue: number
}

export async function getDashboardStats(): Promise<ActionResult<DashboardStats>> {
  const supabase = createAdminClient()
  const today = new Date().toISOString().split('T')[0]

  // Today's orders
  const { count: todayOrders } = await supabase
    .from('orders')
    .select('*', { count: 'exact', head: true })
    .eq('location_id', LOCATION_ID)
    .gte('created_at', `${today}T00:00:00`)
    .lte('created_at', `${today}T23:59:59`)

  // Today's revenue
  const { data: revenueData } = await supabase
    .from('orders')
    .select('total')
    .eq('location_id', LOCATION_ID)
    .gte('created_at', `${today}T00:00:00`)
    .lte('created_at', `${today}T23:59:59`)
    .neq('status', 'cancelled')

  const todayRevenue = revenueData?.reduce((sum, o) => sum + Number(o.total), 0) ?? 0

  // Active members
  const { count: activeMembers } = await supabase
    .from('members')
    .select('*', { count: 'exact', head: true })
    .eq('location_id', LOCATION_ID)
    .eq('is_active', true)

  // Open orders
  const { count: openOrders } = await supabase
    .from('orders')
    .select('*', { count: 'exact', head: true })
    .eq('location_id', LOCATION_ID)
    .in('status', ['pending', 'confirmed', 'preparing', 'ready'])

  return {
    data: {
      todayOrders: todayOrders ?? 0,
      todayRevenue,
      activeMembers: activeMembers ?? 0,
      openOrders: openOrders ?? 0,
    },
  }
}

export async function getRevenueChart(days: number = 7): Promise<ActionResult<RevenueDataPoint[]>> {
  const supabase = createAdminClient()
  const result: RevenueDataPoint[] = []

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    const dateStr = date.toISOString().split('T')[0]

    const { data } = await supabase
      .from('orders')
      .select('total')
      .eq('location_id', LOCATION_ID)
      .gte('created_at', `${dateStr}T00:00:00`)
      .lte('created_at', `${dateStr}T23:59:59`)
      .neq('status', 'cancelled')

    const revenue = data?.reduce((sum, o) => sum + Number(o.total), 0) ?? 0

    const dayLabel = date.toLocaleDateString('de-AT', { weekday: 'short', day: 'numeric' })
    result.push({ label: dayLabel, value: Math.round(revenue * 100) / 100 })
  }

  return { data: result }
}

export async function getTopProducts(limit: number = 5): Promise<ActionResult<TopProduct[]>> {
  const supabase = createAdminClient()

  const { data, error } = await supabase
    .from('order_items')
    .select(`
      product_name,
      quantity,
      total_price,
      orders!inner(location_id, status)
    `)
    .eq('orders.location_id', LOCATION_ID)
    .neq('orders.status', 'cancelled')

  if (error) return { error: error.message }

  // Aggregate by product name
  const productMap = new Map<string, { count: number; revenue: number }>()
  for (const item of data ?? []) {
    const existing = productMap.get(item.product_name) ?? { count: 0, revenue: 0 }
    productMap.set(item.product_name, {
      count: existing.count + item.quantity,
      revenue: existing.revenue + Number(item.total_price),
    })
  }

  const sorted = Array.from(productMap.entries())
    .map(([name, stats]) => ({ name, ...stats }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)

  return { data: sorted }
}
