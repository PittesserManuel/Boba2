import { getOrder } from '@/lib/actions/orders'
import { OrderTracker } from '@/components/shop/order-tracker'
import { formatPrice, formatDateTime, formatOrderNumber } from '@/lib/utils/format'
import { ORDER_MODE_LABELS, PAYMENT_METHOD_LABELS } from '@/lib/utils/constants'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { notFound } from 'next/navigation'

interface Props {
  params: Promise<{ id: string }>
}

export default async function OrderPage({ params }: Props) {
  const { id } = await params
  const result = await getOrder(id)

  if ('error' in result) notFound()
  const order = result.data

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[var(--success-light)] mb-4">
          <span className="text-4xl">✅</span>
        </div>
        <h1 className="text-3xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--foreground)]">
          Bestellung aufgegeben!
        </h1>
        <p className="text-[var(--muted-foreground)] mt-2">
          Deine Bestellnummer:
        </p>
        <p className="text-5xl font-bold text-[var(--primary)] font-[family-name:var(--font-fredoka)] mt-1">
          {formatOrderNumber(order.order_number)}
        </p>
      </div>

      {/* Status Tracker */}
      <div className="bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)] p-6 mb-6">
        <h2 className="font-bold text-[var(--foreground)] mb-2">Bestellstatus</h2>
        <OrderTracker status={order.status} />
      </div>

      {/* Order Details */}
      <div className="bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)] p-6 mb-6">
        <h2 className="font-bold text-[var(--foreground)] mb-4">Bestelldetails</h2>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-[var(--muted-foreground)]">Name</span>
            <span className="font-medium">{order.customer_name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--muted-foreground)]">Modus</span>
            <Badge variant={order.order_mode === 'dine_in' ? 'info' : 'accent'}>
              {ORDER_MODE_LABELS[order.order_mode]}
              {order.table_number && ` - Tisch ${order.table_number}`}
            </Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--muted-foreground)]">Zahlung</span>
            <span className="font-medium">{PAYMENT_METHOD_LABELS[order.payment_method]}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--muted-foreground)]">Zeitpunkt</span>
            <span className="font-medium">{formatDateTime(order.created_at)}</span>
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)] p-6 mb-6">
        <h2 className="font-bold text-[var(--foreground)] mb-4">Artikel</h2>
        <div className="space-y-3">
          {order.items?.map((item) => (
            <div key={item.id} className="flex justify-between text-sm">
              <div>
                <span className="font-medium">
                  {item.quantity}x {item.product_name}
                </span>
                {(item.size || item.temperature) && (
                  <span className="text-[var(--muted-foreground)] ml-1">
                    ({[item.size, item.temperature === 'cold' ? 'Kalt' : item.temperature === 'hot' ? 'Heiß' : null].filter(Boolean).join(', ')})
                  </span>
                )}
              </div>
              <span className="font-medium">{formatPrice(item.total_price)}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-[var(--border)]/50 mt-4 pt-4">
          {order.discount_amount > 0 && (
            <div className="flex justify-between text-sm text-[var(--success)] mb-2">
              <span>Rabatt</span>
              <span>-{formatPrice(order.discount_amount)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-lg">
            <span>Gesamt</span>
            <span className="text-[var(--primary)]">{formatPrice(order.total)}</span>
          </div>
          {order.points_earned > 0 && (
            <div className="flex justify-between text-sm text-[var(--accent-dark)] mt-2">
              <span>⭐ Punkte verdient</span>
              <span className="font-semibold">+{order.points_earned}</span>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Link href="/menu" className="flex-1">
          <button className="w-full py-3 rounded-[var(--radius-md)] bg-[var(--primary)] text-white font-semibold hover:bg-[var(--primary-dark)] transition cursor-pointer">
            Neue Bestellung
          </button>
        </Link>
        <Link href="/orders" className="flex-1">
          <button className="w-full py-3 rounded-[var(--radius-md)] border-2 border-[var(--border)] text-[var(--foreground)] font-semibold hover:border-[var(--primary)] transition cursor-pointer">
            Bestellhistorie
          </button>
        </Link>
      </div>
    </div>
  )
}
