'use client'

import Link from 'next/link'
import type { Category } from '@/lib/types/database'
import { motion } from 'framer-motion'

interface CategoryCardProps {
  category: Category
  index: number
}

export function CategoryCard({ category, index }: CategoryCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
    >
      <Link
        href={`/menu/${category.slug}`}
        className="group block bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] transition-all duration-300 overflow-hidden"
      >
        {/* Image */}
        {category.image_url ? (
          <div className="relative h-36 overflow-hidden">
            <img
              src={category.image_url}
              alt={category.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
            {category.icon && (
              <span className="absolute bottom-3 left-3 text-3xl drop-shadow-lg">
                {category.icon}
              </span>
            )}
          </div>
        ) : (
          <div className="h-36 bg-gradient-to-br from-[var(--secondary-light)] to-[var(--secondary)] flex items-center justify-center">
            <span className="text-5xl">{category.icon || '🧋'}</span>
          </div>
        )}

        {/* Content */}
        <div className="p-4">
          <h3 className="font-bold text-[var(--foreground)] font-[family-name:var(--font-fredoka)] text-lg group-hover:text-[var(--primary)] transition-colors">
            {category.name}
          </h3>
          {category.description && (
            <p className="text-sm text-[var(--muted-foreground)] mt-1 line-clamp-2">
              {category.description}
            </p>
          )}
        </div>
      </Link>
    </motion.div>
  )
}
