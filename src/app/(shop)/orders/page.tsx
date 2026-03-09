'use client'

import { useEffect, useState } from 'react'
import { useMemberStore } from '@/lib/store/member-store'
import { getOrdersByMember } from '@/lib/actions/orders'
import type { Order } from '@/lib/types/database'
import { formatPrice, formatDateTime, formatOrderNumber } from '@/lib/utils/format'
import { ORDER_STATUS_LABELS, ORDER_MODE_LABELS } from '@/lib/utils/constants'
import { Badge } from '@/components/ui/badge'
import { PageSpinner } from '@/components/ui/spinner'
import { ClipboardList } from 'lucide-react'
import Link from 'next/link'

export default function OrdersPage() {
  const member = useMemberStore((s) => s.member)
  const isLoading = useMemberStore((s) => s.isLoading)
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isLoading) return
    if (!member) {
      setLoading(false)
      return
    }

    async function load() {
      const result = await getOrdersByMember(member!.id)
      if ('data' in result) setOrders(result.data)
      setLoading(false)
    }
    load()
  }, [member, isLoading])

  if (loading || isLoading) return <PageSpinner />

  if (!member) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <ClipboardList size={64} className="mx-auto text-[var(--muted-foreground)] mb-4" />
        <h1 className="text-2xl font-bold font-[family-name:var(--font-fredoka)] mb-2">
          Bestellhistorie
        </h1>
        <p className="text-[var(--muted-foreground)] mb-6">
          Melde dich an, um deine Bestellungen zu sehen.
        </p>
        <Link
          href="/signin"
          className="inline-block px-6 py-3 rounded-[var(--radius-md)] bg-[var(--primary)] text-white font-semibold"
        >
          Anmelden
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--foreground)] mb-6">
        Meine Bestellungen
      </h1>

      {orders.length === 0 ? (
        <div className="text-center py-12">
          <ClipboardList size={48} className="mx-auto text-[var(--muted-foreground)] mb-3" />
          <p className="text-[var(--muted-foreground)]">Noch keine Bestellungen.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const statusInfo = ORDER_STATUS_LABELS[order.status]
            return (
              <Link key={order.id} href={`/order/${order.id}`}>
                <div className="bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)] p-4 hover:shadow-[var(--shadow-md)] transition">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-[var(--foreground)] font-[family-name:var(--font-fredoka)]">
                      {formatOrderNumber(order.order_number)}
                    </span>
                    <Badge variant={statusInfo?.color as 'success' | 'warning' | 'error' | 'info'}>
                      {statusInfo?.label}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm text-[var(--muted-foreground)]">
                    <span>{formatDateTime(order.created_at)}</span>
                    <span className="font-semibold text-[var(--foreground)]">
                      {formatPrice(order.total)}
                    </span>
                  </div>
                  {order.items && order.items.length > 0 && (
                    <p className="text-xs text-[var(--muted-foreground)] mt-2 truncate">
                      {order.items.map((i) => `${i.quantity}x ${i.product_name}`).join(', ')}
                    </p>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
