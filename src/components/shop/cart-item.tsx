'use client'

import type { CartItem as CartItemType } from '@/lib/types/cart'
import { useCartStore } from '@/lib/store/cart-store'
import { formatPrice } from '@/lib/utils/format'
import { Minus, Plus, Trash2 } from 'lucide-react'

interface CartItemProps {
  item: CartItemType
}

export function CartItemCard({ item }: CartItemProps) {
  const updateQuantity = useCartStore((s) => s.updateQuantity)
  const removeItem = useCartStore((s) => s.removeItem)

  return (
    <div className="flex gap-4 p-4 bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)]">
      {/* Image */}
      <div className="w-20 h-20 rounded-[var(--radius-md)] overflow-hidden bg-[var(--muted)] shrink-0">
        {item.productImage ? (
          <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-3xl">🧋</div>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <h3 className="font-bold text-[var(--foreground)] font-[family-name:var(--font-fredoka)] truncate">
          {item.productName}
        </h3>

        {/* Customizations */}
        <div className="flex flex-wrap gap-1.5 mt-1">
          {item.size && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--muted)] text-[var(--muted-foreground)]">
              {item.size}
            </span>
          )}
          {item.temperature && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--muted)] text-[var(--muted-foreground)]">
              {item.temperature === 'cold' ? '❄️ Kalt' : '☕ Heiß'}
            </span>
          )}
          {item.sugarLevel && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--muted)] text-[var(--muted-foreground)]">
              Zucker {item.sugarLevel}%
            </span>
          )}
        </div>

        {/* Toppings */}
        {item.selectedIngredients.length > 0 && (
          <p className="text-xs text-[var(--muted-foreground)] mt-1">
            + {item.selectedIngredients.map((i) => i.name).join(', ')}
          </p>
        )}

        {item.notes && (
          <p className="text-xs text-[var(--muted-foreground)] italic mt-1">{item.notes}</p>
        )}

        {/* Quantity & Price */}
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => updateQuantity(item.id, item.quantity - 1)}
              className="w-7 h-7 flex items-center justify-center rounded-full border border-[var(--border)] hover:bg-[var(--muted)] transition cursor-pointer"
            >
              <Minus size={12} />
            </button>
            <span className="w-6 text-center text-sm font-bold">{item.quantity}</span>
            <button
              onClick={() => updateQuantity(item.id, item.quantity + 1)}
              className="w-7 h-7 flex items-center justify-center rounded-full border border-[var(--border)] hover:bg-[var(--muted)] transition cursor-pointer"
            >
              <Plus size={12} />
            </button>
            <button
              onClick={() => removeItem(item.id)}
              className="ml-2 w-7 h-7 flex items-center justify-center rounded-full text-[var(--error)] hover:bg-[var(--error-light)] transition cursor-pointer"
            >
              <Trash2 size={12} />
            </button>
          </div>
          <span className="font-bold text-[var(--primary)]">
            {formatPrice(item.unitPrice * item.quantity)}
          </span>
        </div>
      </div>
    </div>
  )
}
