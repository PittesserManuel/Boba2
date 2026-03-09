'use client'

import { cn } from '@/lib/utils/cn'
import type { OrderStatus } from '@/lib/types/database'
import { Check, Clock, ChefHat, Package, CircleCheck } from 'lucide-react'

interface OrderTrackerProps {
  status: OrderStatus
}

const steps = [
  { key: 'pending', label: 'Offen', icon: Clock },
  { key: 'confirmed', label: 'Bestätigt', icon: Check },
  { key: 'preparing', label: 'Zubereitung', icon: ChefHat },
  { key: 'ready', label: 'Fertig', icon: Package },
  { key: 'completed', label: 'Abgeholt', icon: CircleCheck },
]

const statusOrder: Record<string, number> = {
  pending: 0,
  confirmed: 1,
  preparing: 2,
  ready: 3,
  completed: 4,
  cancelled: -1,
}

export function OrderTracker({ status }: OrderTrackerProps) {
  const currentIndex = statusOrder[status] ?? 0

  if (status === 'cancelled') {
    return (
      <div className="text-center py-6">
        <div className="w-16 h-16 mx-auto rounded-full bg-[var(--error-light)] flex items-center justify-center mb-3">
          <span className="text-3xl">❌</span>
        </div>
        <p className="font-bold text-[var(--error)] text-lg">Bestellung storniert</p>
      </div>
    )
  }

  return (
    <div className="py-6">
      <div className="flex items-center justify-between relative">
        {/* Progress Line */}
        <div className="absolute top-5 left-0 right-0 h-1 bg-[var(--muted)] rounded-full">
          <div
            className="h-full bg-[var(--primary)] rounded-full transition-all duration-700"
            style={{ width: `${(currentIndex / (steps.length - 1)) * 100}%` }}
          />
        </div>

        {/* Steps */}
        {steps.map((step, i) => {
          const isCompleted = i <= currentIndex
          const isCurrent = i === currentIndex
          const Icon = step.icon
          return (
            <div key={step.key} className="relative flex flex-col items-center z-10">
              <div
                className={cn(
                  'w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300',
                  isCompleted
                    ? 'bg-[var(--primary)] text-white shadow-[var(--shadow-primary)]'
                    : 'bg-white border-2 border-[var(--border)] text-[var(--muted-foreground)]',
                  isCurrent && 'ring-4 ring-[var(--primary)]/20 scale-110'
                )}
              >
                <Icon size={18} />
              </div>
              <span
                className={cn(
                  'text-xs mt-2 font-medium',
                  isCompleted ? 'text-[var(--primary)]' : 'text-[var(--muted-foreground)]'
                )}
              >
                {step.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
