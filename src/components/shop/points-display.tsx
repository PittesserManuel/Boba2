'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils/cn'
import { TIER_LABELS, TIER_THRESHOLDS } from '@/lib/utils/constants'

interface PointsDisplayProps {
  currentPoints: number
  lifetimePoints: number
  tier: string
  streakDays: number
}

export function PointsDisplay({ currentPoints, lifetimePoints, tier, streakDays }: PointsDisplayProps) {
  const tierInfo = TIER_LABELS[tier] || TIER_LABELS.bronze
  const nextTier = tier === 'bronze' ? 'silver' : tier === 'silver' ? 'gold' : null
  const nextThreshold = nextTier ? TIER_THRESHOLDS[nextTier] : null
  const progress = nextThreshold ? (lifetimePoints / nextThreshold) * 100 : 100

  return (
    <div className="space-y-4">
      {/* Points Card */}
      <div className="relative overflow-hidden rounded-[var(--radius-lg)] bg-gradient-to-br from-[var(--primary)] to-[var(--primary-dark)] text-white p-6 shadow-[var(--shadow-lg)]">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-6 -translate-x-6" />

        <div className="relative z-10">
          <p className="text-white/80 text-sm font-medium mb-1">Deine Punkte</p>
          <motion.p
            className="text-5xl font-bold font-[family-name:var(--font-fredoka)]"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          >
            {currentPoints}
          </motion.p>

          <div className="flex items-center gap-3 mt-4">
            <div
              className="px-3 py-1 rounded-full text-sm font-bold"
              style={{ backgroundColor: tierInfo.color + '30', color: tierInfo.color }}
            >
              {tierInfo.label}
            </div>
            {streakDays > 0 && (
              <div className="flex items-center gap-1 text-sm text-white/80">
                <span>🔥</span>
                <span>{streakDays} Tage Streak</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tier Progress */}
      {nextTier && nextThreshold && (
        <div className="bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)] p-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-[var(--muted-foreground)]">
              Fortschritt zu{' '}
              <span className="font-bold" style={{ color: TIER_LABELS[nextTier]?.color }}>
                {TIER_LABELS[nextTier]?.label}
              </span>
            </span>
            <span className="font-medium text-[var(--foreground)]">
              {lifetimePoints} / {nextThreshold}
            </span>
          </div>
          <div className="w-full h-3 bg-[var(--muted)] rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: TIER_LABELS[nextTier]?.color }}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(progress, 100)}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </div>
          <p className="text-xs text-[var(--muted-foreground)] mt-1.5">
            Noch {nextThreshold - lifetimePoints} Punkte bis {TIER_LABELS[nextTier]?.label}
          </p>
        </div>
      )}

      {tier === 'gold' && (
        <div className="bg-gradient-to-r from-yellow-50 to-amber-50 rounded-[var(--radius-lg)] border border-yellow-200 p-4 text-center">
          <span className="text-2xl">👑</span>
          <p className="font-bold text-amber-800 mt-1">Gold-Mitglied!</p>
          <p className="text-sm text-amber-700">Du hast den höchsten Status erreicht.</p>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)] p-4 text-center">
          <p className="text-2xl font-bold text-[var(--foreground)] font-[family-name:var(--font-fredoka)]">
            {lifetimePoints}
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">Gesamt verdient</p>
        </div>
        <div className="bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)] p-4 text-center">
          <p className="text-2xl font-bold text-[var(--foreground)] font-[family-name:var(--font-fredoka)]">
            {streakDays}
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">Tage Streak 🔥</p>
        </div>
      </div>
    </div>
  )
}
