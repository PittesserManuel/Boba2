'use client'

import type { Order } from '@/lib/types/database'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Toggle } from '@/components/ui/toggle'
import { formatPrice, formatDateTime, formatOrderNumber, formatRelativeTime } from '@/lib/utils/format'
import { ORDER_STATUS_LABELS, ORDER_MODE_LABELS, PAYMENT_METHOD_LABELS } from '@/lib/utils/constants'
import { Clock, User, MapPin, UtensilsCrossed, CreditCard, Banknote } from 'lucide-react'

interface OrderCardProps {
  order: Order
  onStatusChange: (orderId: string, status: string) => void
  onPaidToggle: (orderId: string, isPaid: boolean) => void
  onCancel: (orderId: string) => void
}

const STATUS_FLOW: Record<string, string> = {
  pending: 'confirmed',
  confirmed: 'preparing',
  preparing: 'ready',
  ready: 'completed',
}

const STATUS_ACTION_LABELS: Record<string, string> = {
  pending: 'Bestätigen',
  confirmed: 'Zubereitung starten',
  preparing: 'Fertig melden',
  ready: 'Abgeschlossen',
}

export function OrderCard({ order, onStatusChange, onPaidToggle, onCancel }: OrderCardProps) {
  const statusInfo = ORDER_STATUS_LABELS[order.status]
  const nextStatus = STATUS_FLOW[order.status]
  const actionLabel = STATUS_ACTION_LABELS[order.status]

  return (
    <div className="bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)] p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <span className="text-xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--primary)]">
            {formatOrderNumber(order.order_number)}
          </span>
          <Badge variant={statusInfo?.color as 'success' | 'warning' | 'error' | 'info'}>
            {statusInfo?.label}
          </Badge>
        </div>
        <div className="flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
          <Clock size={12} />
          <span>{formatRelativeTime(order.created_at)}</span>
        </div>
      </div>

      {/* Customer Info */}
      <div className="flex flex-wrap gap-4 text-sm mb-3">
        <div className="flex items-center gap-1.5 text-[var(--foreground)]">
          <User size={14} className="text-[var(--muted-foreground)]" />
          <span className="font-medium">{order.customer_name}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {order.order_mode === 'pickup' ? (
            <MapPin size={14} className="text-[var(--muted-foreground)]" />
          ) : (
            <UtensilsCrossed size={14} className="text-[var(--muted-foreground)]" />
          )}
          <span>{ORDER_MODE_LABELS[order.order_mode]}</span>
          {order.table_number && <span className="font-medium">Tisch {order.table_number}</span>}
        </div>
        <div className="flex items-center gap-1.5">
          {order.payment_method === 'cash' ? (
            <Banknote size={14} className="text-[var(--muted-foreground)]" />
          ) : (
            <CreditCard size={14} className="text-[var(--muted-foreground)]" />
          )}
          <span>{PAYMENT_METHOD_LABELS[order.payment_method]}</span>
        </div>
      </div>

      {/* Items */}
      {order.items && order.items.length > 0 && (
        <div className="bg-[var(--muted)] rounded-[var(--radius-md)] p-3 mb-3">
          <div className="space-y-1.5">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span>
                  <span className="font-medium">{item.quantity}x</span> {item.product_name}
                  {(item.size || item.temperature) && (
                    <span className="text-[var(--muted-foreground)] text-xs ml-1">
                      ({[item.size, item.temperature].filter(Boolean).join(', ')})
                    </span>
                  )}
                </span>
                <span className="font-medium">{formatPrice(item.total_price)}</span>
              </div>
            ))}
          </div>
          {order.notes && (
            <p className="text-xs text-[var(--warning)] mt-2 font-medium">
              Notiz: {order.notes}
            </p>
          )}
        </div>
      )}

      {/* Total & Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="text-lg font-bold text-[var(--primary)]">
            {formatPrice(order.total)}
          </span>
          <Toggle
            label="Bezahlt"
            checked={order.is_paid}
            onChange={(val) => onPaidToggle(order.id, val)}
          />
        </div>

        <div className="flex items-center gap-2">
          {order.status !== 'completed' && order.status !== 'cancelled' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onCancel(order.id)}
              className="text-[var(--error)] border-[var(--error)]/30 hover:bg-[var(--error)]/5"
            >
              Stornieren
            </Button>
          )}
          {nextStatus && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onStatusChange(order.id, nextStatus)}
            >
              {actionLabel}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
