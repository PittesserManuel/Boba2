import Link from 'next/link'
import { MapPin, Phone, Clock, Instagram, Facebook } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-[var(--foreground)] text-white/80 mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-full bg-[var(--primary)] flex items-center justify-center text-white font-bold text-xl font-[family-name:var(--font-fredoka)]">
                B
              </div>
              <span className="font-bold text-2xl font-[family-name:var(--font-fredoka)] text-white">
                Bobatea
              </span>
            </div>
            <p className="text-sm text-white/60 leading-relaxed">
              Natural Healthy Lifestyle. Frische Zutaten, hausgemachte Sirups und
              authentische asiatische Teekultur.
            </p>
            <div className="flex gap-3 mt-4">
              <a
                href="https://www.instagram.com/bobaaustria/"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition"
              >
                <Instagram size={18} />
              </a>
              <a
                href="https://www.facebook.com/Bobaaustria"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition"
              >
                <Facebook size={18} />
              </a>
            </div>
          </div>

          {/* Kontakt */}
          <div>
            <h3 className="font-bold text-white mb-4 font-[family-name:var(--font-fredoka)]">
              Kontakt
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <MapPin size={16} className="shrink-0 mt-0.5" />
                <span>Zehnergürtel 12-24, 2700 Wiener Neustadt</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={16} className="shrink-0" />
                <span>+43 2622 129940</span>
              </div>
            </div>
          </div>

          {/* Öffnungszeiten */}
          <div>
            <h3 className="font-bold text-white mb-4 font-[family-name:var(--font-fredoka)]">
              Öffnungszeiten
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Clock size={16} className="shrink-0" />
                <div>
                  <p>Mo - Sa: 10:00 - 19:00</p>
                  <p className="text-white/50">Sonntag: Geschlossen</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 mt-8 pt-6 text-center text-xs text-white/40">
          <p>&copy; {new Date().getFullYear()} Bobatea Wiener Neustadt. Alle Rechte vorbehalten.</p>
        </div>
      </div>
    </footer>
  )
}
