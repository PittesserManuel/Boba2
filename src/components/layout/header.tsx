'use client'

import Link from 'next/link'
import { useCartStore } from '@/lib/store/cart-store'
import { useMemberStore } from '@/lib/store/member-store'
import { ShoppingBag, User, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils/cn'

export function Header() {
  const totalItems = useCartStore((s) => s.getTotalItems())
  const member = useMemberStore((s) => s.member)
  const isLoggedIn = useMemberStore((s) => s.isLoggedIn())
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[var(--border)]/50 shadow-[var(--shadow-sm)]">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/menu" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-[var(--primary)] flex items-center justify-center text-white font-bold text-lg font-[family-name:var(--font-fredoka)]">
            B
          </div>
          <span className="font-bold text-xl font-[family-name:var(--font-fredoka)] text-[var(--foreground)] hidden sm:block">
            Bobatea
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          <Link
            href="/menu"
            className="text-sm font-medium text-[var(--muted-foreground)] hover:text-[var(--primary)] transition"
          >
            Speisekarte
          </Link>
          {isLoggedIn && (
            <>
              <Link
                href="/orders"
                className="text-sm font-medium text-[var(--muted-foreground)] hover:text-[var(--primary)] transition"
              >
                Meine Bestellungen
              </Link>
              <Link
                href="/account"
                className="text-sm font-medium text-[var(--muted-foreground)] hover:text-[var(--primary)] transition"
              >
                Konto
              </Link>
            </>
          )}
        </nav>

        {/* Right Side */}
        <div className="flex items-center gap-3">
          {/* Points Badge */}
          {member && (
            <div className="hidden sm:flex items-center gap-1 px-3 py-1 rounded-full bg-[var(--accent)]/30 text-[var(--accent-dark)] text-sm font-semibold">
              <span>⭐</span>
              <span>{member.current_points}</span>
            </div>
          )}

          {/* Cart */}
          <Link
            href="/cart"
            className="relative p-2 rounded-[var(--radius-md)] hover:bg-[var(--muted)] transition"
          >
            <ShoppingBag size={22} className="text-[var(--foreground)]" />
            {totalItems > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 flex items-center justify-center rounded-full bg-[var(--primary)] text-white text-xs font-bold animate-bounce-in">
                {totalItems}
              </span>
            )}
          </Link>

          {/* User */}
          {isLoggedIn ? (
            <Link
              href="/account"
              className="p-2 rounded-[var(--radius-md)] hover:bg-[var(--muted)] transition"
            >
              <User size={22} className="text-[var(--foreground)]" />
            </Link>
          ) : (
            <Link
              href="/signin"
              className="px-4 py-2 rounded-[var(--radius-md)] bg-[var(--primary)] text-white text-sm font-semibold hover:bg-[var(--primary-dark)] transition"
            >
              Anmelden
            </Link>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2 rounded-[var(--radius-md)] hover:bg-[var(--muted)] transition cursor-pointer"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-[var(--border)]/50 bg-white animate-fade-in">
          <nav className="flex flex-col p-4 gap-2">
            <Link
              href="/menu"
              onClick={() => setMenuOpen(false)}
              className="px-4 py-3 rounded-[var(--radius-md)] text-[var(--foreground)] hover:bg-[var(--muted)] transition font-medium"
            >
              Speisekarte
            </Link>
            {isLoggedIn ? (
              <>
                <Link
                  href="/orders"
                  onClick={() => setMenuOpen(false)}
                  className="px-4 py-3 rounded-[var(--radius-md)] text-[var(--foreground)] hover:bg-[var(--muted)] transition font-medium"
                >
                  Meine Bestellungen
                </Link>
                <Link
                  href="/account"
                  onClick={() => setMenuOpen(false)}
                  className="px-4 py-3 rounded-[var(--radius-md)] text-[var(--foreground)] hover:bg-[var(--muted)] transition font-medium"
                >
                  Konto ({member?.current_points ?? 0} Punkte)
                </Link>
              </>
            ) : (
              <Link
                href="/signin"
                onClick={() => setMenuOpen(false)}
                className="px-4 py-3 rounded-[var(--radius-md)] bg-[var(--primary)] text-white text-center font-semibold"
              >
                Anmelden
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
