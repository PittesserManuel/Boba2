'use client'

import { useEffect, useState, useCallback } from 'react'
import { getOrders, updateOrderStatus } from '@/lib/actions/orders'
import type { Order } from '@/lib/types/database'
import { OrderCard } from '@/components/admin/order-card'
import { Tabs } from '@/components/ui/tabs'
import { PageSpinner } from '@/components/ui/spinner'
import { toast } from '@/components/ui/toast'

const STATUS_TABS = [
  { id: 'all', label: 'Alle' },
  { id: 'pending', label: 'Offen' },
  { id: 'confirmed', label: 'Bestätigt' },
  { id: 'preparing', label: 'Zubereitung' },
  { id: 'ready', label: 'Fertig' },
  { id: 'completed', label: 'Abgeschlossen' },
  { id: 'cancelled', label: 'Storniert' },
]

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')

  const loadOrders = useCallback(async () => {
    const status = activeTab === 'all' ? undefined : activeTab
    const res = await getOrders(status)
    if ('data' in res) setOrders(res.data)
    setLoading(false)
  }, [activeTab])

  useEffect(() => {
    loadOrders()
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadOrders, 30000)
    return () => clearInterval(interval)
  }, [loadOrders])

  async function handleStatusChange(orderId: string, status: string) {
    const result = await updateOrderStatus(orderId, { status: status as any })
    if ('error' in result) toast(result.error, 'error')
    else {
      toast('Status aktualisiert!', 'success')
      loadOrders()
    }
  }

  async function handlePaidToggle(orderId: string, isPaid: boolean) {
    await updateOrderStatus(orderId, { is_paid: isPaid })
    loadOrders()
  }

  async function handleCancel(orderId: string) {
    if (!confirm('Bestellung wirklich stornieren?')) return
    const result = await updateOrderStatus(orderId, { status: 'cancelled' })
    if ('error' in result) toast(result.error, 'error')
    else {
      toast('Bestellung storniert.', 'success')
      loadOrders()
    }
  }

  if (loading) return <PageSpinner />

  const tabCounts = STATUS_TABS.reduce((acc, tab) => {
    if (tab.id === 'all') acc[tab.id] = orders.length
    else acc[tab.id] = orders.filter((o) => o.status === tab.id).length
    return acc
  }, {} as Record<string, number>)

  return (
    <div>
      <h1 className="text-2xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--foreground)] mb-6">
        Bestellungen
      </h1>

      <Tabs
        tabs={STATUS_TABS.map((tab) => ({
          value: tab.id,
          label: tab.label,
          count: tabCounts[tab.id],
        }))}
        active={activeTab}
        onChange={(value) => { setActiveTab(value); setLoading(true) }}
      />

      <div className="space-y-4 mt-4">
        {orders.length === 0 ? (
          <div className="text-center py-12 text-[var(--muted-foreground)]">
            Keine Bestellungen in dieser Kategorie.
          </div>
        ) : (
          orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onStatusChange={handleStatusChange}
              onPaidToggle={handlePaidToggle}
              onCancel={handleCancel}
            />
          ))
        )}
      </div>
    </div>
  )
}
