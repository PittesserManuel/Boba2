'use client'

import { useState, useEffect } from 'react'
import type { Member, PointTransaction } from '@/lib/types/database'
import { getPointTransactions, adjustPoints } from '@/lib/actions/members'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { TIER_LABELS } from '@/lib/utils/constants'
import { formatDateTime, formatRelativeTime } from '@/lib/utils/format'
import { toast } from '@/components/ui/toast'

interface MemberDetailProps {
  member: Member | null
  open: boolean
  onClose: () => void
  onUpdate: () => void
}

export function MemberDetail({ member, open, onClose, onUpdate }: MemberDetailProps) {
  const [transactions, setTransactions] = useState<PointTransaction[]>([])
  const [loading, setLoading] = useState(false)
  const [adjustAmount, setAdjustAmount] = useState('')
  const [adjustDesc, setAdjustDesc] = useState('')
  const [adjusting, setAdjusting] = useState(false)

  useEffect(() => {
    if (member && open) {
      loadTransactions()
    }
  }, [member, open])

  async function loadTransactions() {
    if (!member) return
    setLoading(true)
    const res = await getPointTransactions(member.id)
    if ('data' in res) setTransactions(res.data)
    setLoading(false)
  }

  async function handleAdjust(e: React.FormEvent) {
    e.preventDefault()
    if (!member) return
    const amount = parseInt(adjustAmount)
    if (isNaN(amount) || amount === 0) return

    setAdjusting(true)
    const result = await adjustPoints(member.id, amount, adjustDesc || `Manuelle Anpassung: ${amount > 0 ? '+' : ''}${amount}`)
    if ('error' in result) toast(result.error, 'error')
    else {
      toast('Punkte angepasst!', 'success')
      setAdjustAmount('')
      setAdjustDesc('')
      loadTransactions()
      onUpdate()
    }
    setAdjusting(false)
  }

  if (!member) return null

  const tierInfo = TIER_LABELS[member.tier] || TIER_LABELS.bronze

  return (
    <Modal isOpen={open} onClose={onClose} title={member.display_name} size="lg">
      <div className="space-y-6">
        {/* Info */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-[var(--muted-foreground)]">Username</span>
            <p className="font-medium">@{member.username}</p>
          </div>
          <div>
            <span className="text-[var(--muted-foreground)]">E-Mail</span>
            <p className="font-medium">{member.email}</p>
          </div>
          <div>
            <span className="text-[var(--muted-foreground)]">Telefon</span>
            <p className="font-medium">{member.phone || '-'}</p>
          </div>
          <div>
            <span className="text-[var(--muted-foreground)]">Geburtstag</span>
            <p className="font-medium">{member.birthday || '-'}</p>
          </div>
          <div>
            <span className="text-[var(--muted-foreground)]">Tier</span>
            <p>
              <Badge style={{ backgroundColor: tierInfo.color + '20', color: tierInfo.color }}>
                {tierInfo.label}
              </Badge>
            </p>
          </div>
          <div>
            <span className="text-[var(--muted-foreground)]">Streak</span>
            <p className="font-medium">{member.streak_days} Tage 🔥</p>
          </div>
          <div>
            <span className="text-[var(--muted-foreground)]">Aktuelle Punkte</span>
            <p className="font-bold text-lg text-[var(--primary)]">{member.current_points}</p>
          </div>
          <div>
            <span className="text-[var(--muted-foreground)]">Gesamt Punkte</span>
            <p className="font-bold text-lg">{member.lifetime_points}</p>
          </div>
        </div>

        {/* Adjust Points */}
        <form onSubmit={handleAdjust} className="bg-[var(--muted)] rounded-[var(--radius-md)] p-4">
          <h4 className="font-semibold text-sm mb-2">Punkte anpassen</h4>
          <div className="flex gap-2">
            <input
              type="number"
              value={adjustAmount}
              onChange={(e) => setAdjustAmount(e.target.value)}
              placeholder="+50 oder -100"
              required
              className="flex-1 px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm"
            />
            <input
              type="text"
              value={adjustDesc}
              onChange={(e) => setAdjustDesc(e.target.value)}
              placeholder="Beschreibung"
              className="flex-1 px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm"
            />
            <Button type="submit" variant="primary" size="sm" loading={adjusting}>
              Anpassen
            </Button>
          </div>
        </form>

        {/* Transaction History */}
        <div>
          <h4 className="font-semibold text-sm mb-2">Punkte-Verlauf</h4>
          {transactions.length === 0 ? (
            <p className="text-sm text-[var(--muted-foreground)]">Keine Transaktionen.</p>
          ) : (
            <div className="max-h-48 overflow-y-auto space-y-1">
              {transactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between py-1.5 text-sm border-b border-[var(--border)]/30">
                  <div>
                    <span className="text-[var(--foreground)]">{tx.description}</span>
                    <span className="text-xs text-[var(--muted-foreground)] ml-2">
                      {formatRelativeTime(tx.created_at)}
                    </span>
                  </div>
                  <span className={`font-bold ${tx.points > 0 ? 'text-[var(--success)]' : 'text-[var(--error)]'}`}>
                    {tx.points > 0 ? '+' : ''}{tx.points}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
