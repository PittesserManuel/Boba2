'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCartStore } from '@/lib/store/cart-store'
import { useMemberStore } from '@/lib/store/member-store'
import { createOrder } from '@/lib/actions/orders'
import { Button } from '@/components/ui/button'
import { formatPrice } from '@/lib/utils/format'
import { ORDER_MODE_LABELS, PAYMENT_METHOD_LABELS, POINTS_PER_EURO } from '@/lib/utils/constants'
import { ArrowLeft, MapPin, UtensilsCrossed, CreditCard, Banknote } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import Link from 'next/link'
import { toast } from '@/components/ui/toast'

export default function CheckoutPage() {
  const router = useRouter()
  const items = useCartStore((s) => s.items)
  const totalPrice = useCartStore((s) => s.getTotalPrice())
  const clearCart = useCartStore((s) => s.clearCart)
  const member = useMemberStore((s) => s.member)
  const refreshMember = useMemberStore((s) => s.refreshMember)

  const [customerName, setCustomerName] = useState(member?.display_name ?? '')
  const [customerPhone, setCustomerPhone] = useState(member?.phone ?? '')
  const [orderMode, setOrderMode] = useState<'pickup' | 'dine_in'>('pickup')
  const [tableNumber, setTableNumber] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card'>('cash')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (items.length === 0) {
    router.replace('/cart')
    return null
  }

  const pointsToEarn = member ? Math.floor(totalPrice * POINTS_PER_EURO) : 0

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!customerName.trim()) {
      setError('Bitte gib deinen Namen ein.')
      return
    }
    if (orderMode === 'dine_in' && !tableNumber.trim()) {
      setError('Bitte gib deine Tischnummer ein.')
      return
    }

    setError('')
    setLoading(true)

    const result = await createOrder({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim() || undefined,
      orderMode,
      tableNumber: tableNumber.trim() || undefined,
      paymentMethod,
      items,
      memberId: member?.id,
      notes: notes.trim() || undefined,
    })

    if ('error' in result) {
      setError(result.error)
      setLoading(false)
      return
    }

    clearCart()
    if (member) refreshMember()
    toast('Bestellung aufgegeben!')
    router.push(`/order/${result.data.id}`)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Link
        href="/cart"
        className="inline-flex items-center gap-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--primary)] transition mb-6"
      >
        <ArrowLeft size={16} />
        Zurück zum Warenkorb
      </Link>

      <h1 className="text-2xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--foreground)] mb-8">
        Kasse
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Order Mode */}
        <div>
          <h3 className="font-semibold text-[var(--foreground)] mb-3">Bestellmodus</h3>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setOrderMode('pickup')}
              className={cn(
                'flex flex-col items-center gap-2 p-4 rounded-[var(--radius-lg)] border-2 transition-all cursor-pointer',
                orderMode === 'pickup'
                  ? 'border-[var(--primary)] bg-[var(--primary)]/5'
                  : 'border-[var(--border)] hover:border-[var(--primary-light)]'
              )}
            >
              <MapPin size={24} className={orderMode === 'pickup' ? 'text-[var(--primary)]' : 'text-[var(--muted-foreground)]'} />
              <span className="font-medium">Abholung</span>
            </button>
            <button
              type="button"
              onClick={() => setOrderMode('dine_in')}
              className={cn(
                'flex flex-col items-center gap-2 p-4 rounded-[var(--radius-lg)] border-2 transition-all cursor-pointer',
                orderMode === 'dine_in'
                  ? 'border-[var(--primary)] bg-[var(--primary)]/5'
                  : 'border-[var(--border)] hover:border-[var(--primary-light)]'
              )}
            >
              <UtensilsCrossed size={24} className={orderMode === 'dine_in' ? 'text-[var(--primary)]' : 'text-[var(--muted-foreground)]'} />
              <span className="font-medium">Vor Ort</span>
            </button>
          </div>
        </div>

        {/* Table Number */}
        {orderMode === 'dine_in' && (
          <div>
            <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
              Tischnummer
            </label>
            <input
              type="text"
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              placeholder="z.B. 5"
              required
              className="w-full px-4 py-2.5 rounded-[var(--radius-md)] border border-[var(--border)] bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition"
            />
          </div>
        )}

        {/* Customer Info */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
              Name *
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Dein Name"
              required
              className="w-full px-4 py-2.5 rounded-[var(--radius-md)] border border-[var(--border)] bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
              Telefon (optional)
            </label>
            <input
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="Für Benachrichtigung"
              className="w-full px-4 py-2.5 rounded-[var(--radius-md)] border border-[var(--border)] bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition"
            />
          </div>
        </div>

        {/* Payment */}
        <div>
          <h3 className="font-semibold text-[var(--foreground)] mb-3">Zahlung</h3>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPaymentMethod('cash')}
              className={cn(
                'flex items-center gap-3 p-4 rounded-[var(--radius-lg)] border-2 transition-all cursor-pointer',
                paymentMethod === 'cash'
                  ? 'border-[var(--primary)] bg-[var(--primary)]/5'
                  : 'border-[var(--border)] hover:border-[var(--primary-light)]'
              )}
            >
              <Banknote size={22} className={paymentMethod === 'cash' ? 'text-[var(--primary)]' : 'text-[var(--muted-foreground)]'} />
              <span className="font-medium">Bar</span>
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('card')}
              className={cn(
                'flex items-center gap-3 p-4 rounded-[var(--radius-lg)] border-2 transition-all cursor-pointer',
                paymentMethod === 'card'
                  ? 'border-[var(--primary)] bg-[var(--primary)]/5'
                  : 'border-[var(--border)] hover:border-[var(--primary-light)]'
              )}
            >
              <CreditCard size={22} className={paymentMethod === 'card' ? 'text-[var(--primary)]' : 'text-[var(--muted-foreground)]'} />
              <span className="font-medium">Karte</span>
            </button>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
            Anmerkungen (optional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Besondere Wünsche..."
            rows={2}
            className="w-full px-4 py-2.5 rounded-[var(--radius-md)] border border-[var(--border)] bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition resize-none"
          />
        </div>

        {/* Summary */}
        <div className="bg-[var(--muted)] rounded-[var(--radius-lg)] p-5">
          <h3 className="font-semibold text-[var(--foreground)] mb-3">Zusammenfassung</h3>
          <div className="space-y-2 text-sm">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">
                  {item.quantity}x {item.productName}
                  {item.size && ` (${item.size})`}
                </span>
                <span>{formatPrice(item.unitPrice * item.quantity)}</span>
              </div>
            ))}
            <div className="border-t border-[var(--border)] pt-2 flex justify-between font-bold text-base">
              <span>Gesamt</span>
              <span className="text-[var(--primary)]">{formatPrice(totalPrice)}</span>
            </div>
            {member && pointsToEarn > 0 && (
              <div className="flex justify-between text-[var(--accent-dark)]">
                <span>⭐ Du verdienst</span>
                <span className="font-semibold">{pointsToEarn} Punkte</span>
              </div>
            )}
          </div>
        </div>

        {error && (
          <p className="text-[var(--error)] text-sm text-center">{error}</p>
        )}

        <Button
          type="submit"
          variant="primary"
          size="xl"
          className="w-full"
          loading={loading}
        >
          Bestellung aufgeben - {formatPrice(totalPrice)}
        </Button>
      </form>
    </div>
  )
}
