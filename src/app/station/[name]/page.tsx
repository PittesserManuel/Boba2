'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { getOrders, updateOrderStatus } from '@/lib/actions/orders'
import type { Order } from '@/lib/types/database'
import { KanbanColumn } from '@/components/station/kanban-column'
import { STATION_LABELS } from '@/lib/utils/constants'
import { toast } from '@/components/ui/toast'
import { PageSpinner } from '@/components/ui/spinner'
import { Maximize, Volume2, VolumeX, RefreshCw } from 'lucide-react'
import Link from 'next/link'

export default function StationPage() {
  const params = useParams()
  const stationName = params.name as string
  const stationLabel = STATION_LABELS[stationName] || stationName

  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [prevCount, setPrevCount] = useState(0)

  const loadOrders = useCallback(async () => {
    // Load pending + confirmed + preparing + ready orders
    const results = await Promise.all([
      getOrders('pending'),
      getOrders('confirmed'),
      getOrders('preparing'),
      getOrders('ready'),
    ])

    const allOrders: Order[] = []
    for (const res of results) {
      if ('data' in res) allOrders.push(...res.data)
    }

    // Sort by created_at
    allOrders.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())

    // Sound notification for new orders
    const newPending = allOrders.filter((o) => o.status === 'pending').length
    if (soundEnabled && newPending > prevCount && prevCount > 0) {
      try {
        const audio = new Audio('/sounds/notification.mp3')
        audio.play().catch(() => {})
      } catch {}
    }
    setPrevCount(newPending)

    setOrders(allOrders)
    setLoading(false)
  }, [soundEnabled, prevCount])

  useEffect(() => {
    loadOrders()
    const interval = setInterval(loadOrders, 10000) // Every 10 seconds
    return () => clearInterval(interval)
  }, [loadOrders])

  async function handleAction(orderId: string, nextStatus: string) {
    const result = await updateOrderStatus(orderId, { status: nextStatus as any })
    if ('error' in result) toast(result.error, 'error')
    else {
      toast('Status aktualisiert!', 'success')
      loadOrders()
    }
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      document.exitFullscreen()
    } else {
      document.documentElement.requestFullscreen()
    }
  }

  if (loading) return <PageSpinner />

  const pendingOrders = orders.filter((o) => o.status === 'pending' || o.status === 'confirmed')
  const preparingOrders = orders.filter((o) => o.status === 'preparing')
  const readyOrders = orders.filter((o) => o.status === 'ready')

  return (
    <div className="min-h-screen p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/orders"
            className="text-sm text-[var(--muted-foreground)] hover:text-[var(--primary)] transition"
          >
            ← Admin
          </Link>
          <h1 className="text-2xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--foreground)]">
            {stationLabel}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadOrders}
            className="p-2 rounded-[var(--radius-md)] hover:bg-[var(--muted)] transition cursor-pointer"
            title="Aktualisieren"
          >
            <RefreshCw size={20} className="text-[var(--muted-foreground)]" />
          </button>
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 rounded-[var(--radius-md)] hover:bg-[var(--muted)] transition cursor-pointer"
            title={soundEnabled ? 'Ton aus' : 'Ton an'}
          >
            {soundEnabled ? (
              <Volume2 size={20} className="text-[var(--success)]" />
            ) : (
              <VolumeX size={20} className="text-[var(--muted-foreground)]" />
            )}
          </button>
          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-[var(--radius-md)] hover:bg-[var(--muted)] transition cursor-pointer"
            title="Vollbild"
          >
            <Maximize size={20} className="text-[var(--muted-foreground)]" />
          </button>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex gap-6 overflow-x-auto pb-4">
        <KanbanColumn
          title="Neue Bestellungen"
          orders={pendingOrders}
          color="var(--warning)"
          onAction={handleAction}
        />
        <KanbanColumn
          title="In Zubereitung"
          orders={preparingOrders}
          color="var(--info)"
          onAction={handleAction}
        />
        <KanbanColumn
          title="Fertig"
          orders={readyOrders}
          color="var(--success)"
          onAction={handleAction}
        />
      </div>
    </div>
  )
}
