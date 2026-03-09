'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { cn } from '@/lib/utils/cn'
import {
  LayoutDashboard,
  ShoppingBag,
  Droplets,
  FolderOpen,
  ClipboardList,
  Monitor,
  Users,
  Gift,
  Ticket,
  Newspaper,
  TrendingUp,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useState } from 'react'

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Produkte', icon: ShoppingBag },
  { href: '/admin/ingredients', label: 'Zutaten', icon: Droplets },
  { href: '/admin/categories', label: 'Kategorien', icon: FolderOpen },
  { href: '/admin/orders', label: 'Bestellungen', icon: ClipboardList },
  { href: '/admin/members', label: 'Mitglieder', icon: Users },
  { href: '/admin/rewards', label: 'Prämien', icon: Gift },
  { href: '/admin/coupons', label: 'Gutscheine', icon: Ticket },
  { href: '/admin/news', label: 'News', icon: Newspaper },
  { href: '/admin/upsells', label: 'Upsells', icon: TrendingUp },
  { href: '/admin/settings', label: 'Einstellungen', icon: Settings },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-screen bg-[var(--foreground)] text-white flex flex-col z-40 transition-all duration-300',
        collapsed ? 'w-16' : 'w-60'
      )}
    >
      {/* Logo */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        {!collapsed && (
          <Link href="/admin" className="font-bold text-lg font-[family-name:var(--font-fredoka)]">
            🧋 Bobatea
          </Link>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-[var(--radius-sm)] hover:bg-white/10 transition cursor-pointer"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-1 px-2">
          {navItems.map((item) => {
            const isActive =
              item.href === '/admin'
                ? pathname === '/admin'
                : pathname.startsWith(item.href)
            const Icon = item.icon
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-md)] transition-all',
                    isActive
                      ? 'bg-[var(--primary)] text-white'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon size={20} className="shrink-0" />
                  {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Station Link & Logout */}
      <div className="p-2 border-t border-white/10 space-y-1">
        <Link
          href="/station/tea-bar"
          className="flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-md)] text-white/70 hover:text-white hover:bg-white/10 transition"
          title={collapsed ? 'Station' : undefined}
        >
          <Monitor size={20} className="shrink-0" />
          {!collapsed && <span className="text-sm font-medium">Station</span>}
        </Link>
        <Link
          href="/menu"
          className="flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-md)] text-white/50 hover:text-white/80 hover:bg-white/5 transition"
          title={collapsed ? 'Abmelden' : undefined}
        >
          <LogOut size={20} className="shrink-0" />
          {!collapsed && <span className="text-sm font-medium">Zum Shop</span>}
        </Link>
      </div>
    </aside>
  )
}
