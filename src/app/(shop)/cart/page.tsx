'use client'

import { useCartStore } from '@/lib/store/cart-store'
import { CartItemCard } from '@/components/shop/cart-item'
import { Button } from '@/components/ui/button'
import { formatPrice } from '@/lib/utils/format'
import { ShoppingBag, ArrowLeft, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useMemberStore } from '@/lib/store/member-store'
import { POINTS_PER_EURO } from '@/lib/utils/constants'

export default function CartPage() {
  const items = useCartStore((s) => s.items)
  const totalPrice = useCartStore((s) => s.getTotalPrice())
  const totalItems = useCartStore((s) => s.getTotalItems())
  const clearCart = useCartStore((s) => s.clearCart)
  const member = useMemberStore((s) => s.member)

  const pointsToEarn = member ? Math.floor(totalPrice * POINTS_PER_EURO) : 0

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <ShoppingBag size={64} className="mx-auto text-[var(--muted-foreground)] mb-4" />
        <h1 className="text-2xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--foreground)] mb-2">
          Dein Warenkorb ist leer
        </h1>
        <p className="text-[var(--muted-foreground)] mb-6">
          Entdecke unsere Speisekarte und füge Produkte hinzu!
        </p>
        <Link href="/menu">
          <Button variant="primary" size="lg">
            Zur Speisekarte
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Link
        href="/menu"
        className="inline-flex items-center gap-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--primary)] transition mb-6"
      >
        <ArrowLeft size={16} />
        Weiter einkaufen
      </Link>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--foreground)]">
          Warenkorb ({totalItems})
        </h1>
        <button
          onClick={clearCart}
          className="flex items-center gap-1.5 text-sm text-[var(--error)] hover:underline cursor-pointer"
        >
          <Trash2 size={14} />
          Leeren
        </button>
      </div>

      {/* Items */}
      <div className="space-y-3 mb-8">
        {items.map((item) => (
          <CartItemCard key={item.id} item={item} />
        ))}
      </div>

      {/* Summary */}
      <div className="bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)] p-6">
        <div className="space-y-3">
          <div className="flex justify-between text-[var(--foreground)]">
            <span>Zwischensumme</span>
            <span className="font-semibold">{formatPrice(totalPrice)}</span>
          </div>

          {member && pointsToEarn > 0 && (
            <div className="flex justify-between text-[var(--accent-dark)]">
              <span className="flex items-center gap-1">
                <span>⭐</span> Du verdienst
              </span>
              <span className="font-semibold">{pointsToEarn} Punkte</span>
            </div>
          )}

          <div className="border-t border-[var(--border)]/50 pt-3 flex justify-between">
            <span className="text-lg font-bold text-[var(--foreground)]">Gesamt</span>
            <span className="text-lg font-bold text-[var(--primary)]">
              {formatPrice(totalPrice)}
            </span>
          </div>
        </div>

        <Link href="/checkout" className="block mt-6">
          <Button variant="primary" size="xl" className="w-full">
            Zur Kasse
          </Button>
        </Link>

        {!member && (
          <p className="text-center text-xs text-[var(--muted-foreground)] mt-3">
            <Link href="/signin" className="text-[var(--primary)] font-semibold hover:underline">
              Melde dich an
            </Link>
            {' '}um Punkte zu sammeln!
          </p>
        )}
      </div>
    </div>
  )
}
