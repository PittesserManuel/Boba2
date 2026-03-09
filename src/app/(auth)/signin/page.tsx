'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { loginMember } from '@/lib/actions/auth'
import { User, Lock, AlertCircle } from 'lucide-react'
import Link from 'next/link'

export default function CustomerSignInPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const result = await loginMember(username, password)

    if ('error' in result) {
      setError(result.error)
      setLoading(false)
      return
    }

    router.push('/menu')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[var(--background)] to-[var(--secondary-light)] p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[var(--primary)] text-white text-3xl font-bold font-[var(--font-fredoka)] mb-4 shadow-[var(--shadow-primary)]">
            B
          </div>
          <h1 className="text-3xl font-bold font-[var(--font-fredoka)] text-[var(--foreground)]">
            Willkommen zurück!
          </h1>
          <p className="text-[var(--muted-foreground)] mt-2">
            Melde dich an um Punkte zu sammeln
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-[var(--radius-lg)] shadow-[var(--shadow-lg)] p-8 animate-fade-in">
          {error && (
            <div className="flex items-center gap-2 p-3 mb-6 rounded-[var(--radius-md)] bg-[var(--error-light)] text-[var(--error)] text-sm">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
                Benutzername
              </label>
              <div className="relative">
                <User
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
                />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Dein Benutzername"
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-white text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
                Passwort
              </label>
              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Passwort eingeben"
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-white text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-[var(--radius-md)] bg-gradient-to-r from-[var(--primary)] to-[var(--primary-light)] text-white font-bold text-lg hover:shadow-[var(--shadow-primary)] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 active:scale-[0.98]"
            >
              {loading ? 'Anmelden...' : 'Anmelden'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-[var(--muted-foreground)] text-sm">
              Noch kein Konto?{' '}
              <Link
                href="/join"
                className="text-[var(--primary)] font-semibold hover:underline"
              >
                Jetzt registrieren
              </Link>
            </p>
          </div>
        </div>

        <div className="text-center mt-6">
          <Link
            href="/menu"
            className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition"
          >
            Ohne Konto weiter zur Speisekarte
          </Link>
        </div>
      </div>
    </div>
  )
}
