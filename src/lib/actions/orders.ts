'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import type { Order, OrderItem, OrderUpdate, ActionResult } from '@/lib/types/database'
import type { CartItem } from '@/lib/types/cart'
import { POINTS_PER_EURO } from '@/lib/utils/constants'

const LOC = () => process.env.NEXT_PUBLIC_LOCATION_ID!

interface CreateOrderInput {
  customerName: string
  customerPhone?: string
  orderMode: 'pickup' | 'dine_in'
  tableNumber?: string
  paymentMethod: 'cash' | 'card'
  items: CartItem[]
  memberId?: string
  couponCode?: string
  discountAmount?: number
  notes?: string
}

export async function createOrder(input: CreateOrderInput): Promise<ActionResult<Order>> {
  const admin = createAdminClient()

  const subtotal = input.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0)
  const discount = input.discountAmount ?? 0
  const total = Math.max(0, subtotal - discount)
  const pointsEarned = input.memberId ? Math.floor(total * POINTS_PER_EURO) : 0

  // Determine stations involved
  const stationStatus: Record<string, string> = {}
  // We'll set all stations to 'pending' - the station view handles filtering
  stationStatus['tea-bar'] = 'pending'
  stationStatus['waffle'] = 'pending'
  stationStatus['blender'] = 'pending'
  stationStatus['special'] = 'pending'

  // Create order
  const { data: order, error: orderError } = await admin
    .from('orders')
    .insert({
      location_id: LOC(),
      customer_name: input.customerName,
      customer_phone: input.customerPhone || null,
      order_mode: input.orderMode,
      table_number: input.tableNumber || null,
      status: 'pending',
      pickup_status: 'waiting',
      station_status: stationStatus,
      payment_method: input.paymentMethod,
      is_paid: input.paymentMethod === 'card',
      subtotal,
      discount_amount: discount,
      total,
      member_id: input.memberId || null,
      points_earned: pointsEarned,
      coupon_id: null,
      notes: input.notes || null,
    })
    .select()
    .single()

  if (orderError || !order) return { error: orderError?.message ?? 'Bestellung konnte nicht erstellt werden.' }

  // Create order items
  const orderItems = input.items.map((item) => ({
    order_id: order.id,
    product_id: item.productId,
    product_name: item.productName,
    quantity: item.quantity,
    unit_price: item.unitPrice,
    total_price: item.unitPrice * item.quantity,
    size: item.size,
    temperature: item.temperature,
    sugar_level: item.sugarLevel,
    ice_level: item.iceLevel,
    selected_ingredients: item.selectedIngredients,
    notes: item.notes,
  }))

  const { error: itemsError } = await admin
    .from('order_items')
    .insert(orderItems)

  if (itemsError) {
    // Rollback order
    await admin.from('orders').delete().eq('id', order.id)
    return { error: 'Bestellpositionen konnten nicht erstellt werden.' }
  }

  // Award points if member
  if (input.memberId && pointsEarned > 0) {
    await admin.from('point_transactions').insert({
      member_id: input.memberId,
      type: 'earned',
      points: pointsEarned,
      description: `Bestellung #${order.order_number}`,
      order_id: order.id,
    })

    // Update member points
    const { data: member } = await admin
      .from('members')
      .select('current_points, lifetime_points')
      .eq('id', input.memberId)
      .single()

    if (member) {
      await admin.from('members').update({
        current_points: member.current_points + pointsEarned,
        lifetime_points: member.lifetime_points + pointsEarned,
        last_order_date: new Date().toISOString().split('T')[0],
      }).eq('id', input.memberId)
    }
  }

  return { data: order }
}

export async function getOrder(id: string): Promise<ActionResult<Order>> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('orders')
    .select('*, items:order_items(*)')
    .eq('id', id)
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function getOrders(status?: string): Promise<ActionResult<Order[]>> {
  const admin = createAdminClient()
  let query = admin
    .from('orders')
    .select('*, items:order_items(*)')
    .eq('location_id', LOC())
    .order('created_at', { ascending: false })

  if (status && status !== 'all') {
    query = query.eq('status', status)
  }

  const { data, error } = await query
  if (error) return { error: error.message }
  return { data: data ?? [] }
}

export async function getOrdersByMember(memberId: string): Promise<ActionResult<Order[]>> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('orders')
    .select('*, items:order_items(*)')
    .eq('member_id', memberId)
    .order('created_at', { ascending: false })

  if (error) return { error: error.message }
  return { data: data ?? [] }
}

export async function updateOrderStatus(id: string, updates: OrderUpdate): Promise<ActionResult<Order>> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('orders')
    .update(updates)
    .eq('id', id)
    .select('*, items:order_items(*)')
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function getTodayStats(): Promise<ActionResult<{ orderCount: number; revenue: number; pendingCount: number }>> {
  const admin = createAdminClient()
  const today = new Date().toISOString().split('T')[0]

  const { data: orders, error } = await admin
    .from('orders')
    .select('total, status')
    .eq('location_id', LOC())
    .gte('created_at', `${today}T00:00:00`)

  if (error) return { error: error.message }

  const orderCount = orders?.length ?? 0
  const revenue = orders?.reduce((sum, o) => sum + (o.total || 0), 0) ?? 0
  const pendingCount = orders?.filter((o) => ['pending', 'confirmed', 'preparing'].includes(o.status)).length ?? 0

  return { data: { orderCount, revenue, pendingCount } }
}
