'use client'

import { useEffect, useState } from 'react'
import { useMemberStore } from '@/lib/store/member-store'
import { getRewards, getRedeemedRewards, redeemReward } from '@/lib/actions/rewards'
import type { Reward, RedeemedReward } from '@/lib/types/database'
import { RewardCard } from '@/components/shop/reward-card'
import { PageSpinner } from '@/components/ui/spinner'
import { Badge } from '@/components/ui/badge'
import { Tabs } from '@/components/ui/tabs'
import { ArrowLeft, Gift, Star } from 'lucide-react'
import { toast } from '@/components/ui/toast'
import { formatDateTime } from '@/lib/utils/format'
import Link from 'next/link'

export default function RewardsPage() {
  const member = useMemberStore((s) => s.member)
  const isLoading = useMemberStore((s) => s.isLoading)
  const refreshMember = useMemberStore((s) => s.refreshMember)

  const [rewards, setRewards] = useState<Reward[]>([])
  const [redeemed, setRedeemed] = useState<RedeemedReward[]>([])
  const [loading, setLoading] = useState(true)
  const [redeemingId, setRedeemingId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('available')

  useEffect(() => {
    if (isLoading) return
    if (!member) {
      setLoading(false)
      return
    }

    async function load() {
      const [rewardsRes, redeemedRes] = await Promise.all([
        getRewards(),
        getRedeemedRewards(member!.id),
      ])
      if ('data' in rewardsRes) setRewards(rewardsRes.data)
      if ('data' in redeemedRes) setRedeemed(redeemedRes.data)
      setLoading(false)
    }
    load()
  }, [member, isLoading])

  async function handleRedeem(rewardId: string) {
    if (!member) return
    setRedeemingId(rewardId)

    const result = await redeemReward(member.id, rewardId)
    if ('error' in result) {
      toast(result.error, 'error')
    } else {
      toast('Prämie eingelöst!', 'success')
      await refreshMember()
      // Refresh redeemed list
      const redeemedRes = await getRedeemedRewards(member.id)
      if ('data' in redeemedRes) setRedeemed(redeemedRes.data)
    }
    setRedeemingId(null)
  }

  if (loading || isLoading) return <PageSpinner />

  if (!member) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <Gift size={64} className="mx-auto text-[var(--muted-foreground)] mb-4" />
        <h1 className="text-2xl font-bold font-[family-name:var(--font-fredoka)] mb-2">
          Prämien
        </h1>
        <p className="text-[var(--muted-foreground)] mb-6">
          Melde dich an um Prämien einzulösen.
        </p>
        <Link
          href="/signin"
          className="inline-block px-6 py-3 rounded-[var(--radius-md)] bg-[var(--primary)] text-white font-semibold"
        >
          Anmelden
        </Link>
      </div>
    )
  }

  const unusedRedeemed = redeemed.filter((r) => !r.is_used && new Date(r.expires_at) > new Date())
  const usedRedeemed = redeemed.filter((r) => r.is_used || new Date(r.expires_at) <= new Date())

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Link
        href="/account"
        className="inline-flex items-center gap-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--primary)] transition mb-6"
      >
        <ArrowLeft size={16} />
        Zurück zum Konto
      </Link>

      <h1 className="text-2xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--foreground)] mb-2">
        Prämien
      </h1>

      {/* Current Points */}
      <div className="bg-gradient-to-r from-[var(--primary)] to-[var(--primary-dark)] rounded-[var(--radius-lg)] p-4 text-white mb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/80 text-sm">Verfügbare Punkte</p>
            <p className="text-3xl font-bold font-[family-name:var(--font-fredoka)]">
              {member.current_points}
            </p>
          </div>
          <Star size={36} className="text-white/30" />
        </div>
      </div>

      {/* How it works */}
      <div className="bg-[var(--muted)] rounded-[var(--radius-lg)] p-4 mb-6">
        <h3 className="font-semibold text-sm text-[var(--foreground)] mb-2">So funktioniert es</h3>
        <ul className="space-y-1.5 text-sm text-[var(--muted-foreground)]">
          <li className="flex items-start gap-2">
            <span>🧋</span>
            <span>Bestelle und verdiene 10 Punkte pro Euro.</span>
          </li>
          <li className="flex items-start gap-2">
            <span>⭐</span>
            <span>Sammle Punkte und löse sie für Prämien ein.</span>
          </li>
          <li className="flex items-start gap-2">
            <span>🎁</span>
            <span>Eingelöste Prämien sind 30 Tage gültig.</span>
          </li>
        </ul>
      </div>

      {/* Tabs */}
      <Tabs
        tabs={[
          { value: 'available', label: 'Verfügbar', count: rewards.length },
          { value: 'redeemed', label: 'Eingelöst', count: unusedRedeemed.length },
        ]}
        active={activeTab}
        onChange={setActiveTab}
      />

      {/* Available Rewards */}
      {activeTab === 'available' && (
        <div className="space-y-3 mt-4">
          {rewards.length === 0 ? (
            <div className="text-center py-8">
              <Gift size={48} className="mx-auto text-[var(--muted-foreground)] mb-3" />
              <p className="text-[var(--muted-foreground)]">Noch keine Prämien verfügbar.</p>
            </div>
          ) : (
            rewards.map((reward) => (
              <RewardCard
                key={reward.id}
                reward={reward}
                currentPoints={member.current_points}
                onRedeem={handleRedeem}
                loading={redeemingId === reward.id}
              />
            ))
          )}
        </div>
      )}

      {/* Redeemed Rewards */}
      {activeTab === 'redeemed' && (
        <div className="space-y-3 mt-4">
          {unusedRedeemed.length === 0 && usedRedeemed.length === 0 ? (
            <div className="text-center py-8">
              <Star size={48} className="mx-auto text-[var(--muted-foreground)] mb-3" />
              <p className="text-[var(--muted-foreground)]">Noch keine Prämien eingelöst.</p>
            </div>
          ) : (
            <>
              {unusedRedeemed.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-[var(--foreground)] mb-2">Aktiv</h3>
                  {unusedRedeemed.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white rounded-[var(--radius-lg)] border-2 border-[var(--primary)]/20 shadow-[var(--shadow-sm)] p-4 mb-2"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-bold text-[var(--foreground)]">{item.reward_name}</h4>
                          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                            Gültig bis {formatDateTime(item.expires_at)}
                          </p>
                        </div>
                        <Badge variant="success">Aktiv</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {usedRedeemed.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-[var(--muted-foreground)] mb-2 mt-4">Verwendet / Abgelaufen</h3>
                  {usedRedeemed.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white rounded-[var(--radius-md)] border border-[var(--border)]/50 p-3 mb-2 opacity-60"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{item.reward_name}</span>
                        <Badge variant="default">
                          {item.is_used ? 'Verwendet' : 'Abgelaufen'}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
