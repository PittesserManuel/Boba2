import type { Order } from '@/lib/types/database'
import { StationOrderCard } from './station-order-card'

interface KanbanColumnProps {
  title: string
  orders: Order[]
  color: string
  onAction: (orderId: string, nextStatus: string) => void
}

export function KanbanColumn({ title, orders, color, onAction }: KanbanColumnProps) {
  return (
    <div className="flex-1 min-w-[320px]">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
        <h2 className="font-bold text-[var(--foreground)] font-[family-name:var(--font-fredoka)]">
          {title}
        </h2>
        <span className="bg-[var(--muted)] text-[var(--muted-foreground)] text-xs font-bold px-2 py-0.5 rounded-full">
          {orders.length}
        </span>
      </div>
      <div className="space-y-3 min-h-[200px]">
        {orders.length === 0 ? (
          <div className="text-center py-8 text-sm text-[var(--muted-foreground)] bg-[var(--muted)]/50 rounded-[var(--radius-lg)] border-2 border-dashed border-[var(--border)]">
            Keine Bestellungen
          </div>
        ) : (
          orders.map((order) => (
            <StationOrderCard key={order.id} order={order} onAction={onAction} />
          ))
        )}
      </div>
    </div>
  )
}
