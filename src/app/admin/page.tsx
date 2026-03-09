'use client'

import { useEffect, useState } from 'react'
import { getDashboardStats, getRevenueChart, getTopProducts } from '@/lib/actions/dashboard'
import { StatCard } from '@/components/admin/stat-card'
import { RevenueChart } from '@/components/admin/chart-wrapper'
import { formatPrice } from '@/lib/utils/format'
import { PageSpinner } from '@/components/ui/spinner'
import { ShoppingBag, DollarSign, Users, Clock } from 'lucide-react'

interface Stats {
  todayOrders: number
  todayRevenue: number
  activeMembers: number
  openOrders: number
}

interface RevenueData {
  label: string
  value: number
}

interface TopProduct {
  name: string
  count: number
  revenue: number
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [revenueData, setRevenueData] = useState<RevenueData[]>([])
  const [topProducts, setTopProducts] = useState<TopProduct[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [statsRes, revenueRes, productsRes] = await Promise.all([
        getDashboardStats(),
        getRevenueChart(7),
        getTopProducts(5),
      ])

      if ('data' in statsRes) setStats(statsRes.data)
      if ('data' in revenueRes) setRevenueData(revenueRes.data)
      if ('data' in productsRes) setTopProducts(productsRes.data)
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <PageSpinner />

  return (
    <div>
      <h1 className="text-2xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--foreground)] mb-6">
        Dashboard
      </h1>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Heutige Bestellungen"
          value={stats?.todayOrders ?? 0}
          icon={ShoppingBag}
          color="primary"
        />
        <StatCard
          title="Heutiger Umsatz"
          value={formatPrice(stats?.todayRevenue ?? 0)}
          icon={DollarSign}
          color="success"
        />
        <StatCard
          title="Aktive Mitglieder"
          value={stats?.activeMembers ?? 0}
          icon={Users}
          color="info"
        />
        <StatCard
          title="Offene Bestellungen"
          value={stats?.openOrders ?? 0}
          icon={Clock}
          color="warning"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2">
          <RevenueChart data={revenueData} />
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)] p-5">
          <h3 className="font-bold text-[var(--foreground)] mb-4">Top Produkte</h3>
          {topProducts.length === 0 ? (
            <p className="text-sm text-[var(--muted-foreground)]">Noch keine Verkäufe.</p>
          ) : (
            <div className="space-y-3">
              {topProducts.map((product, i) => (
                <div key={product.name} className="flex items-center gap-3">
                  <span className="text-sm font-bold text-[var(--muted-foreground)] w-5">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[var(--foreground)] truncate">
                      {product.name}
                    </p>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      {product.count}x verkauft
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-[var(--foreground)]">
                    {formatPrice(product.revenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
