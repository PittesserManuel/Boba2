'use client'

import { useEffect, useState } from 'react'
import { getLocationSettings, updateLocationSettings } from '@/lib/actions/settings'
import type { Location } from '@/lib/types/database'
import { Button } from '@/components/ui/button'
import { PageSpinner } from '@/components/ui/spinner'
import { toast } from '@/components/ui/toast'

const DAYS = [
  { key: 'monday', label: 'Montag' },
  { key: 'tuesday', label: 'Dienstag' },
  { key: 'wednesday', label: 'Mittwoch' },
  { key: 'thursday', label: 'Donnerstag' },
  { key: 'friday', label: 'Freitag' },
  { key: 'saturday', label: 'Samstag' },
  { key: 'sunday', label: 'Sonntag' },
]

export default function AdminSettingsPage() {
  const [location, setLocation] = useState<Location | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [zip, setZip] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [themeColor, setThemeColor] = useState('#d41442')
  const [hours, setHours] = useState<Record<string, { open: string; close: string } | null>>({})

  useEffect(() => {
    loadSettings()
  }, [])

  async function loadSettings() {
    const res = await getLocationSettings()
    if ('data' in res) {
      const loc = res.data
      setLocation(loc)
      setName(loc.name)
      setAddress(loc.address)
      setCity(loc.city)
      setZip(loc.zip)
      setPhone(loc.phone)
      setEmail(loc.email)
      setThemeColor(loc.theme_color)
      setHours(loc.opening_hours as Record<string, { open: string; close: string } | null> || {})
    }
    setLoading(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    // Convert null entries to closed format for OpeningHours type
    const openingHours: Record<string, { open: string; close: string; closed?: boolean }> = {}
    for (const [day, val] of Object.entries(hours)) {
      openingHours[day] = val ? { open: val.open, close: val.close } : { open: '', close: '', closed: true }
    }
    const result = await updateLocationSettings({
      name, address, city, zip, phone, email, theme_color: themeColor, opening_hours: openingHours,
    })
    if ('error' in result) toast(result.error, 'error')
    else toast('Einstellungen gespeichert!', 'success')
    setSaving(false)
  }

  function updateHours(day: string, field: 'open' | 'close', value: string) {
    setHours((prev) => ({
      ...prev,
      [day]: prev[day] ? { ...prev[day]!, [field]: value } : { open: value, close: value },
    }))
  }

  function toggleDay(day: string, enabled: boolean) {
    setHours((prev) => ({
      ...prev,
      [day]: enabled ? { open: '10:00', close: '19:00' } : null,
    }))
  }

  if (loading) return <PageSpinner />

  return (
    <div>
      <h1 className="text-2xl font-bold font-[family-name:var(--font-fredoka)] text-[var(--foreground)] mb-6">
        Einstellungen
      </h1>

      <form onSubmit={handleSubmit} className="space-y-8 max-w-2xl">
        {/* Location Info */}
        <div className="bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)] p-6">
          <h2 className="font-bold text-[var(--foreground)] mb-4">Standort-Informationen</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">Adresse</label>
              <input value={address} onChange={(e) => setAddress(e.target.value)} required className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Stadt</label>
              <input value={city} onChange={(e) => setCity(e.target.value)} required className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">PLZ</label>
              <input value={zip} onChange={(e) => setZip(e.target.value)} required className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Telefon</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} required className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">E-Mail</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-3 py-2 border border-[var(--border)] rounded-[var(--radius-md)] text-sm" />
            </div>
          </div>
        </div>

        {/* Opening Hours */}
        <div className="bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)] p-6">
          <h2 className="font-bold text-[var(--foreground)] mb-4">Öffnungszeiten</h2>
          <div className="space-y-3">
            {DAYS.map((day) => {
              const dayHours = hours[day.key]
              const isOpen = dayHours !== null && dayHours !== undefined
              return (
                <div key={day.key} className="flex items-center gap-4">
                  <label className="w-28 text-sm font-medium">{day.label}</label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={isOpen}
                      onChange={(e) => toggleDay(day.key, e.target.checked)}
                    />
                    Geöffnet
                  </label>
                  {isOpen && (
                    <>
                      <input
                        type="time"
                        value={dayHours?.open ?? '10:00'}
                        onChange={(e) => updateHours(day.key, 'open', e.target.value)}
                        className="px-2 py-1.5 border border-[var(--border)] rounded-[var(--radius-sm)] text-sm"
                      />
                      <span className="text-sm text-[var(--muted-foreground)]">bis</span>
                      <input
                        type="time"
                        value={dayHours?.close ?? '19:00'}
                        onChange={(e) => updateHours(day.key, 'close', e.target.value)}
                        className="px-2 py-1.5 border border-[var(--border)] rounded-[var(--radius-sm)] text-sm"
                      />
                    </>
                  )}
                  {!isOpen && <span className="text-sm text-[var(--muted-foreground)]">Geschlossen</span>}
                </div>
              )
            })}
          </div>
        </div>

        {/* Theme */}
        <div className="bg-white rounded-[var(--radius-lg)] border border-[var(--border)]/50 shadow-[var(--shadow-sm)] p-6">
          <h2 className="font-bold text-[var(--foreground)] mb-4">Design</h2>
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium">Primärfarbe</label>
            <input
              type="color"
              value={themeColor}
              onChange={(e) => setThemeColor(e.target.value)}
              className="w-12 h-10 rounded cursor-pointer border border-[var(--border)]"
            />
            <span className="text-sm text-[var(--muted-foreground)] font-mono">{themeColor}</span>
          </div>
        </div>

        <Button type="submit" variant="primary" size="lg" loading={saving} className="w-full">
          Einstellungen speichern
        </Button>
      </form>
    </div>
  )
}
