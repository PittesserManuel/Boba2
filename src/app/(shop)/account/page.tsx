'use client'

import { useEffect, useState } from 'react'
import { useMemberStore } from '@/lib/store/member-store'
import { getOrdersByMember } from '@/lib/actions/orders'
import { getPointTransactions } from '@/lib/actions/members'
import type { Order, PointTransaction } from '@/lib/types/database'
import { PointsDisplay } from '@/components/shop/points-display'
import { formatPrice, formatDateTime, formatOrderNumber, formatRelativeTime } from '@/lib/utils/format'
import { ORDER_STATUS_LABELS } from '@/lib/utils/constants'
import { Badge } from '@/components/ui/badge'
import { PageSpinner } from '@/components/ui/spinner'
import { LogOut, Gift, ClipboardList, History } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function AccountPage() {
  const member = useMemberStore((s) => s.member)
  const isLoading = useMemberStore((s) => s.isLoading)
  const logout = useMemberStore((s) => s.logout)
  const router = useRouter()

  const [orders, setOrders] = useState<Order[]>([])
  const [transactions, setTransactions] = useState<PointTransaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isLoading) return
    if (!member) {
      setLoading(false)
      return
    }

    async function load() {
      const [ordersRes, txRes] = await Promise.all([
        getOrdersByMember(member!.id),
        getPointTransactions(member!.id),
      ])
      if ('data' in ordersRes) setOrders(ordersRes.data.slice(0, 5))
      if ('data' in txRes) setTransactions(txRes.data.slice(0, 10))
      setLoading(false)
    }
    load()
  }, [member, isLoading])

  if (loading || isLoading) return <PageSpinner />

  if (!member) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="text-6xl mb-4">🧋</div>
        <h1 className="text-2xl font-bold font-[family-name:var(--font-fredoka)] mb-2">
          Mein Konto
        </h1>
        <p className="text-[var(--muted-foreground)] mb-6">
          Melde dich an um Punkte zu sammeln und Prämien einzulösen!
        </p>
        <div className="flex gap-3 justify-center">
          <Link
            href="/signin"
            className="px-6 py-3 rounded-[var(--radius-md)] bg-[var(--primary)] text-white font-semibold"
          >
            Anmelden
          </Link>
          <Link
            href="/join"
            className="px-6 py-3 rounded-[var(--radius-md)] border-2 border-[var(--border)] text-[var(--foreground)] font-semibold"
          >
            Registrieren
          </Link>
        </div>
      </div>
    )
  }

  async function handleLogout() {
    await logout()
    router.push('/menu')
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--foreground)]">
            Hallo, {member.display_name}!
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">@{member.username}</p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--error)] transition cursor-pointer"
        >
          <LogOut size={16} />
          Abmelden
        </button>
      </div>

      {/* Points Display */}
      <PointsDisplay
        currentPoints={member.current_points}
        lifetimePoints={member.lifetime_points}
        tier={member.tier}
        streakDays={member.streak_days}
      />

      {/* Quick Links */}
      <div className="grid grid-cols-2 gap-3 mt-6">
        <Link href="/account/rewards">
          <div className="bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)] p-4 text-center hover:shadow-[var(--shadow-md)] transition">
            <Gift size={24} className="mx-auto text-[var(--primary)] mb-2" />
            <span className="font-semibold text-sm text-[var(--foreground)]">Prämien</span>
          </div>
        </Link>
        <Link href="/orders">
          <div className="bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)] p-4 text-center hover:shadow-[var(--shadow-md)] transition">
            <ClipboardList size={24} className="mx-auto text-[var(--primary)] mb-2" />
            <span className="font-semibold text-sm text-[var(--foreground)]">Bestellungen</span>
          </div>
        </Link>
      </div>

      {/* Recent Orders */}
      {orders.length > 0 && (
        <div className="mt-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-[var(--foreground)]">Letzte Bestellungen</h2>
            <Link href="/orders" className="text-sm text-[var(--primary)] font-medium hover:underline">
              Alle anzeigen
            </Link>
          </div>
          <div className="space-y-2">
            {orders.map((order) => {
              const statusInfo = ORDER_STATUS_LABELS[order.status]
              return (
                <Link key={order.id} href={`/order/${order.id}`}>
                  <div className="bg-white rounded-[var(--radius-md)] border border-[var(--border)]/50 p-3 hover:shadow-[var(--shadow-sm)] transition">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm font-[family-name:var(--font-fredoka)]">
                        {formatOrderNumber(order.order_number)}
                      </span>
                      <Badge variant={statusInfo?.color as 'success' | 'warning' | 'error' | 'info'} className="text-xs">
                        {statusInfo?.label}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)] mt-1">
                      <span>{formatRelativeTime(order.created_at)}</span>
                      <span className="font-semibold text-[var(--foreground)]">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      )}

      {/* Point History */}
      {transactions.length > 0 && (
        <div className="mt-8">
          <div className="flex items-center gap-2 mb-3">
            <History size={18} className="text-[var(--muted-foreground)]" />
            <h2 className="font-bold text-[var(--foreground)]">Punkte-Verlauf</h2>
          </div>
          <div className="bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)] divide-y divide-[var(--border)]/50">
            {transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-[var(--foreground)]">{tx.description}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {formatRelativeTime(tx.created_at)}
                  </p>
                </div>
                <span
                  className={`font-bold text-sm ${
                    tx.points > 0 ? 'text-[var(--success)]' : 'text-[var(--error)]'
                  }`}
                >
                  {tx.points > 0 ? '+' : ''}{tx.points}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
