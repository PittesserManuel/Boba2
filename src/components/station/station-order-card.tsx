'use client'

import { useEffect, useState } from 'react'
import type { Order } from '@/lib/types/database'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatOrderNumber } from '@/lib/utils/format'
import { ORDER_MODE_LABELS } from '@/lib/utils/constants'
import { Clock, UtensilsCrossed, MapPin } from 'lucide-react'

interface StationOrderCardProps {
  order: Order
  onAction: (orderId: string, nextStatus: string) => void
}

export function StationOrderCard({ order, onAction }: StationOrderCardProps) {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    const created = new Date(order.created_at).getTime()
    const update = () => setElapsed(Math.floor((Date.now() - created) / 1000))
    update()
    const interval = setInterval(update, 1000)
    return () => clearInterval(interval)
  }, [order.created_at])

  const minutes = Math.floor(elapsed / 60)
  const seconds = elapsed % 60
  const isLate = minutes >= 5

  const nextStatus =
    order.status === 'pending' ? 'confirmed' :
    order.status === 'confirmed' ? 'preparing' :
    order.status === 'preparing' ? 'ready' :
    order.status === 'ready' ? 'completed' : null

  const actionLabel =
    order.status === 'pending' ? 'Bestätigen' :
    order.status === 'confirmed' ? 'Zubereitung' :
    order.status === 'preparing' ? 'Fertig' :
    order.status === 'ready' ? 'Abgeholt' : null

  return (
    <div className="bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)] p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-2xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--primary)]">
          {formatOrderNumber(order.order_number)}
        </span>
        <div className={`flex items-center gap-1 text-sm font-mono font-bold ${isLate ? 'text-[var(--error)]' : 'text-[var(--muted-foreground)]'}`}>
          <Clock size={14} />
          {minutes}:{seconds.toString().padStart(2, '0')}
        </div>
      </div>

      {/* Customer */}
      <div className="flex items-center gap-3 text-sm mb-3">
        <span className="font-medium">{order.customer_name}</span>
        <div className="flex items-center gap-1 text-[var(--muted-foreground)]">
          {order.order_mode === 'pickup' ? <MapPin size={12} /> : <UtensilsCrossed size={12} />}
          <span>{ORDER_MODE_LABELS[order.order_mode]}</span>
          {order.table_number && <span className="font-medium"> T{order.table_number}</span>}
        </div>
      </div>

      {/* Items */}
      <div className="space-y-2 mb-3">
        {order.items?.map((item) => (
          <div key={item.id} className="bg-[var(--muted)] rounded-[var(--radius-md)] p-2.5">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-[var(--primary)]">{item.quantity}x</span>
              <span className="font-semibold text-[var(--foreground)]">{item.product_name}</span>
            </div>
            {(item.size || item.temperature || item.sugar_level || item.ice_level) && (
              <div className="flex flex-wrap gap-1.5 mt-1">
                {item.size && <Badge variant="info" className="text-xs">{item.size}</Badge>}
                {item.temperature && <Badge variant={item.temperature === 'hot' ? 'warning' : 'info'} className="text-xs">{item.temperature === 'hot' ? 'Heiß' : 'Kalt'}</Badge>}
                {item.sugar_level && <Badge variant="default" className="text-xs">Zucker {item.sugar_level}%</Badge>}
                {item.ice_level && <Badge variant="default" className="text-xs">{item.ice_level}</Badge>}
              </div>
            )}
            {item.selected_ingredients && (item.selected_ingredients as any[]).length > 0 && (
              <p className="text-xs text-[var(--accent-dark)] mt-1 font-medium">
                + {(item.selected_ingredients as any[]).map((i: any) => i.name).join(', ')}
              </p>
            )}
            {item.notes && (
              <p className="text-xs text-[var(--warning)] mt-1 font-medium">Notiz: {item.notes}</p>
            )}
          </div>
        ))}
      </div>

      {order.notes && (
        <p className="text-sm text-[var(--warning)] font-medium mb-3 bg-[var(--warning)]/10 rounded-[var(--radius-sm)] px-2 py-1">
          Bestell-Notiz: {order.notes}
        </p>
      )}

      {/* Action */}
      {nextStatus && actionLabel && (
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          onClick={() => onAction(order.id, nextStatus)}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
