'use client'

import { useState } from 'react'
import type { Product, Ingredient, SugarLevel, IceLevel } from '@/lib/types/database'
import { useCartStore } from '@/lib/store/cart-store'
import { formatPrice } from '@/lib/utils/format'
import { SUGAR_LEVELS, ICE_LEVELS, SIZES, TEMPERATURES } from '@/lib/utils/constants'
import { AllergenBadges } from '@/components/shop/allergen-badges'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/toast'
import { Minus, Plus, ShoppingBag, Check } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { motion } from 'framer-motion'

interface ProductConfiguratorProps {
  product: Product
  ingredients: Ingredient[]
}

export function ProductConfigurator({ product, ingredients }: ProductConfiguratorProps) {
  const addItem = useCartStore((s) => s.addItem)

  const [selectedSize, setSelectedSize] = useState<string>(
    product.available_sizes[0] ?? ''
  )
  const [selectedTemp, setSelectedTemp] = useState<string>(
    product.available_temps[0] ?? ''
  )
  const [sugarLevel, setSugarLevel] = useState<SugarLevel>('100')
  const [iceLevel, setIceLevel] = useState<IceLevel>('normal_ice')
  const [selectedIngredients, setSelectedIngredients] = useState<Set<string>>(new Set())
  const [quantity, setQuantity] = useState(1)
  const [notes, setNotes] = useState('')
  const [added, setAdded] = useState(false)

  // Calculate price
  const basePrice =
    product.prices && selectedSize && product.prices[selectedSize]
      ? product.prices[selectedSize]
      : product.base_price

  const ingredientTotal = ingredients
    .filter((i) => selectedIngredients.has(i.id))
    .reduce((sum, i) => sum + i.price, 0)

  const unitPrice = basePrice + ingredientTotal

  function toggleIngredient(id: string) {
    setSelectedIngredients((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function handleAddToCart() {
    const selectedIngs = ingredients
      .filter((i) => selectedIngredients.has(i.id))
      .map((i) => ({ id: i.id, name: i.name, price: i.price }))

    addItem({
      productId: product.id,
      productName: product.name,
      productImage: product.image_url,
      categoryName: product.category?.name ?? '',
      quantity,
      size: selectedSize || null,
      temperature: selectedTemp || null,
      sugarLevel: selectedTemp === 'hot' ? null : sugarLevel,
      iceLevel: selectedTemp === 'hot' ? null : iceLevel,
      selectedIngredients: selectedIngs,
      unitPrice,
      notes: notes.trim() || null,
    })

    setAdded(true)
    toast('In den Warenkorb gelegt!')
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div className="space-y-8">
      {/* Product Image */}
      <div className="relative h-64 md:h-80 rounded-[var(--radius-lg)] overflow-hidden bg-[var(--muted)]">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[var(--secondary-light)] to-[var(--secondary)]">
            <span className="text-8xl">🧋</span>
          </div>
        )}
      </div>

      {/* Name & Description */}
      <div>
        <h1 className="text-3xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--foreground)]">
          {product.name}
        </h1>
        {product.description && (
          <p className="text-[var(--muted-foreground)] mt-2">{product.description}</p>
        )}
        <AllergenBadges allergens={product.allergens} size="md" className="mt-3" />
      </div>

      {/* Size Selection */}
      {product.available_sizes.length > 0 && (
        <div>
          <h3 className="font-semibold text-[var(--foreground)] mb-3">Größe</h3>
          <div className="flex gap-3">
            {product.available_sizes.map((size) => {
              const sizeLabel = SIZES.find((s) => s.value === size)?.label ?? size
              const price = product.prices?.[size] ?? product.base_price
              return (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={cn(
                    'flex-1 py-3 px-4 rounded-[var(--radius-md)] border-2 text-center transition-all cursor-pointer',
                    selectedSize === size
                      ? 'border-[var(--primary)] bg-[var(--primary)]/5 text-[var(--primary)]'
                      : 'border-[var(--border)] text-[var(--foreground)] hover:border-[var(--primary-light)]'
                  )}
                >
                  <div className="font-bold text-lg">{size}</div>
                  <div className="text-sm font-medium">{sizeLabel}</div>
                  <div className="text-sm mt-1">{formatPrice(price)}</div>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Temperature */}
      {product.available_temps.length > 0 && (
        <div>
          <h3 className="font-semibold text-[var(--foreground)] mb-3">Temperatur</h3>
          <div className="flex gap-3">
            {product.available_temps.map((temp) => {
              const tempInfo = TEMPERATURES.find((t) => t.value === temp)
              return (
                <button
                  key={temp}
                  onClick={() => setSelectedTemp(temp)}
                  className={cn(
                    'flex-1 py-3 px-4 rounded-[var(--radius-md)] border-2 text-center transition-all cursor-pointer',
                    selectedTemp === temp
                      ? 'border-[var(--primary)] bg-[var(--primary)]/5 text-[var(--primary)]'
                      : 'border-[var(--border)] text-[var(--foreground)] hover:border-[var(--primary-light)]'
                  )}
                >
                  <span className="text-2xl block mb-1">{tempInfo?.icon}</span>
                  <span className="font-medium">{tempInfo?.label ?? temp}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Sugar Level (only for cold drinks) */}
      {selectedTemp !== 'hot' && product.is_customizable && (
        <div>
          <h3 className="font-semibold text-[var(--foreground)] mb-3">Zuckerstufe</h3>
          <div className="flex gap-2">
            {SUGAR_LEVELS.map((level) => (
              <button
                key={level.value}
                onClick={() => setSugarLevel(level.value as SugarLevel)}
                className={cn(
                  'flex-1 py-2 px-2 rounded-[var(--radius-md)] border-2 text-center text-sm transition-all cursor-pointer',
                  sugarLevel === level.value
                    ? 'border-[var(--primary)] bg-[var(--primary)]/5 text-[var(--primary)] font-bold'
                    : 'border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--primary-light)]'
                )}
              >
                {level.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Ice Level (only for cold drinks) */}
      {selectedTemp !== 'hot' && product.is_customizable && (
        <div>
          <h3 className="font-semibold text-[var(--foreground)] mb-3">Eismenge</h3>
          <div className="flex gap-2">
            {ICE_LEVELS.map((level) => (
              <button
                key={level.value}
                onClick={() => setIceLevel(level.value as IceLevel)}
                className={cn(
                  'flex-1 py-2 px-2 rounded-[var(--radius-md)] border-2 text-center text-sm transition-all cursor-pointer',
                  iceLevel === level.value
                    ? 'border-[var(--primary)] bg-[var(--primary)]/5 text-[var(--primary)] font-bold'
                    : 'border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--primary-light)]'
                )}
              >
                <span className="block text-lg mb-0.5">{level.icon}</span>
                {level.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Toppings */}
      {ingredients.length > 0 && (
        <div>
          <h3 className="font-semibold text-[var(--foreground)] mb-3">Toppings</h3>
          <div className="space-y-2">
            {ingredients.map((ing) => (
              <button
                key={ing.id}
                onClick={() => toggleIngredient(ing.id)}
                className={cn(
                  'w-full flex items-center gap-3 p-3 rounded-[var(--radius-md)] border-2 transition-all text-left cursor-pointer',
                  selectedIngredients.has(ing.id)
                    ? 'border-[var(--primary)] bg-[var(--primary)]/5'
                    : 'border-[var(--border)] hover:border-[var(--primary-light)]'
                )}
              >
                <div
                  className={cn(
                    'w-5 h-5 rounded-[4px] border-2 flex items-center justify-center shrink-0 transition-colors',
                    selectedIngredients.has(ing.id)
                      ? 'bg-[var(--primary)] border-[var(--primary)]'
                      : 'border-[var(--border)]'
                  )}
                >
                  {selectedIngredients.has(ing.id) && (
                    <Check size={12} className="text-white" />
                  )}
                </div>
                <div className="flex-1">
                  <span className="font-medium text-[var(--foreground)]">{ing.name}</span>
                  {ing.allergens.length > 0 && (
                    <span className="text-xs text-[var(--muted-foreground)] ml-2">
                      ({ing.allergens.map((a) => a).join(', ')})
                    </span>
                  )}
                </div>
                <span className="font-semibold text-[var(--primary)]">
                  +{formatPrice(ing.price)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Notes */}
      <div>
        <h3 className="font-semibold text-[var(--foreground)] mb-3">Anmerkungen</h3>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Besondere Wünsche..."
          className="w-full px-4 py-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-white text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition resize-none"
          rows={2}
        />
      </div>

      {/* Quantity & Add to Cart */}
      <div className="sticky bottom-0 bg-white border-t border-[var(--border)]/50 -mx-4 px-4 py-4 md:relative md:border-0 md:mx-0 md:px-0 md:py-0">
        <div className="flex items-center gap-4">
          {/* Quantity */}
          <div className="flex items-center gap-2 bg-[var(--muted)] rounded-[var(--radius-md)] p-1">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-9 h-9 flex items-center justify-center rounded-[var(--radius-sm)] hover:bg-white transition cursor-pointer"
            >
              <Minus size={16} />
            </button>
            <span className="w-8 text-center font-bold">{quantity}</span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="w-9 h-9 flex items-center justify-center rounded-[var(--radius-sm)] hover:bg-white transition cursor-pointer"
            >
              <Plus size={16} />
            </button>
          </div>

          {/* Add Button */}
          <Button
            onClick={handleAddToCart}
            variant="primary"
            size="lg"
            className="flex-1"
          >
            {added ? (
              <>
                <Check size={20} />
                Hinzugefügt!
              </>
            ) : (
              <>
                <ShoppingBag size={20} />
                {formatPrice(unitPrice * quantity)} - In den Warenkorb
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
