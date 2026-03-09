'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { registerMember } from '@/lib/actions/auth'
import { User, Lock, Smile, AlertCircle, Gift } from 'lucide-react'
import Link from 'next/link'
import { WELCOME_BONUS_POINTS } from '@/lib/utils/constants'

export default function CustomerJoinPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (username.length < 3) {
      setError('Benutzername muss mindestens 3 Zeichen lang sein.')
      return
    }
    if (password.length < 6) {
      setError('Passwort muss mindestens 6 Zeichen lang sein.')
      return
    }
    if (!displayName.trim()) {
      setError('Bitte gib deinen Namen ein.')
      return
    }

    setLoading(true)
    const result = await registerMember(username, password, displayName)

    if ('error' in result) {
      setError(result.error)
      setLoading(false)
      return
    }

    router.push('/account')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[var(--background)] to-[var(--accent)]/20 p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[var(--primary)] text-white text-3xl font-bold font-[var(--font-fredoka)] mb-4 shadow-[var(--shadow-primary)]">
            B
          </div>
          <h1 className="text-3xl font-bold font-[var(--font-fredoka)] text-[var(--foreground)]">
            Werde Mitglied!
          </h1>
          <p className="text-[var(--muted-foreground)] mt-2">
            Sammle Punkte und löse Prämien ein
          </p>
        </div>

        {/* Bonus Banner */}
        <div className="flex items-center gap-3 p-4 mb-6 rounded-[var(--radius-lg)] bg-[var(--accent)]/30 border border-[var(--accent)]">
          <Gift className="text-[var(--accent-dark)] shrink-0" size={24} />
          <div>
            <p className="font-semibold text-[var(--foreground)] text-sm">
              {WELCOME_BONUS_POINTS} Willkommenspunkte
            </p>
            <p className="text-[var(--muted-foreground)] text-xs">
              Direkt nach der Registrierung auf deinem Konto!
            </p>
          </div>
        </div>

        {/* Register Card */}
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
                Dein Name
              </label>
              <div className="relative">
                <Smile
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
                />
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Wie heißt du?"
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-white text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition"
                />
              </div>
            </div>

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
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                  placeholder="Wähle einen Benutzernamen"
                  required
                  minLength={3}
                  className="w-full pl-10 pr-4 py-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-white text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition"
                />
              </div>
              <p className="text-xs text-[var(--muted-foreground)] mt-1">
                Nur Kleinbuchstaben, Zahlen und Unterstriche
              </p>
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
                  placeholder="Mindestens 6 Zeichen"
                  required
                  minLength={6}
                  className="w-full pl-10 pr-4 py-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-white text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-[var(--radius-md)] bg-gradient-to-r from-[var(--primary)] to-[var(--primary-light)] text-white font-bold text-lg hover:shadow-[var(--shadow-primary)] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 active:scale-[0.98]"
            >
              {loading ? 'Wird erstellt...' : 'Konto erstellen'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-[var(--muted-foreground)] text-sm">
              Schon registriert?{' '}
              <Link
                href="/signin"
                className="text-[var(--primary)] font-semibold hover:underline"
              >
                Anmelden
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
