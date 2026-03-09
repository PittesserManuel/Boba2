'use client'

import { cn } from '@/lib/utils/cn'
import type { Reward } from '@/lib/types/database'
import { Gift, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface RewardCardProps {
  reward: Reward
  currentPoints: number
  onRedeem: (rewardId: string) => void
  loading?: boolean
}

export function RewardCard({ reward, currentPoints, onRedeem, loading }: RewardCardProps) {
  const canAfford = currentPoints >= reward.points_cost
  const isDiscount = reward.reward_type === 'discount_percent'

  return (
    <div
      className={cn(
        'bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)] p-5 transition-all',
        canAfford && 'hover:shadow-[var(--shadow-md)] hover:border-[var(--primary)]/30'
      )}
    >
      <div className="flex items-start gap-4">
        <div
          className={cn(
            'w-12 h-12 rounded-full flex items-center justify-center shrink-0',
            canAfford
              ? 'bg-[var(--primary)]/10 text-[var(--primary)]'
              : 'bg-[var(--muted)] text-[var(--muted-foreground)]'
          )}
        >
          {isDiscount ? <Star size={22} /> : <Gift size={22} />}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-[var(--foreground)] font-[family-name:var(--font-fredoka)]">
            {reward.name}
          </h3>
          {reward.description && (
            <p className="text-sm text-[var(--muted-foreground)] mt-0.5">{reward.description}</p>
          )}

          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-1">
              <span className="text-sm">⭐</span>
              <span
                className={cn(
                  'font-bold text-sm',
                  canAfford ? 'text-[var(--primary)]' : 'text-[var(--muted-foreground)]'
                )}
              >
                {reward.points_cost} Punkte
              </span>
            </div>

            <Button
              variant={canAfford ? 'primary' : 'outline'}
              size="sm"
              onClick={() => onRedeem(reward.id)}
              disabled={!canAfford || loading}
              loading={loading}
            >
              {canAfford ? 'Einlösen' : 'Nicht genug'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
