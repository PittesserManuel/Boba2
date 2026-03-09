'use client'

import type { Product } from '@/lib/types/database'
import { formatPrice } from '@/lib/utils/format'
import { getAllergenIcon } from '@/lib/utils/allergens'
import { Plus } from 'lucide-react'
import { motion } from 'framer-motion'
import Link from 'next/link'

interface ProductCardProps {
  product: Product
  index: number
}

export function ProductCard({ product, index }: ProductCardProps) {
  const displayPrice = product.base_price

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4 }}
    >
      <Link
        href={`/product/${product.id}`}
        className="group block bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] transition-all duration-300 overflow-hidden"
      >
        {/* Image */}
        <div className="relative h-44 overflow-hidden bg-[var(--muted)]">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[var(--secondary-light)] to-[var(--secondary)]">
              <span className="text-5xl">🧋</span>
            </div>
          )}

          {/* Sizes Badge */}
          {product.available_sizes.length > 0 && (
            <div className="absolute top-2 left-2 flex gap-1">
              {product.available_sizes.map((size) => (
                <span
                  key={size}
                  className="px-2 py-0.5 text-xs font-bold rounded-full bg-white/90 text-[var(--foreground)] shadow-sm"
                >
                  {size}
                </span>
              ))}
            </div>
          )}

          {/* Quick Add */}
          <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="w-9 h-9 rounded-full bg-[var(--primary)] text-white flex items-center justify-center shadow-[var(--shadow-primary)]">
              <Plus size={18} />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="font-bold text-[var(--foreground)] font-[family-name:var(--font-fredoka)] line-clamp-1">
            {product.name}
          </h3>

          {product.description && (
            <p className="text-sm text-[var(--muted-foreground)] mt-1 line-clamp-2">
              {product.description}
            </p>
          )}

          {/* Allergens */}
          {product.allergens.length > 0 && (
            <div className="flex gap-1 mt-2">
              {product.allergens.slice(0, 4).map((a) => (
                <span key={a} className="text-xs" title={a}>
                  {getAllergenIcon(a)}
                </span>
              ))}
              {product.allergens.length > 4 && (
                <span className="text-xs text-[var(--muted-foreground)]">
                  +{product.allergens.length - 4}
                </span>
              )}
            </div>
          )}

          {/* Price */}
          <div className="flex items-center justify-between mt-3">
            <span className="text-lg font-bold text-[var(--primary)] font-[family-name:var(--font-fredoka)]">
              {product.prices && Object.keys(product.prices).length > 0
                ? `ab ${formatPrice(Math.min(...Object.values(product.prices)))}`
                : formatPrice(displayPrice)}
            </span>

            {/* Temp icons */}
            {product.available_temps.length > 0 && (
              <div className="flex gap-1 text-sm">
                {product.available_temps.includes('cold') && <span>❄️</span>}
                {product.available_temps.includes('hot') && <span>☕</span>}
              </div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
