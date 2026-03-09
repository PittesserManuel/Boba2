'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'

export function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[var(--primary)] via-[var(--primary-light)] to-[var(--primary)]">
      {/* Decorative Bubbles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-10 left-[10%] w-20 h-20 rounded-full bg-white/10 animate-float" />
        <div className="absolute top-20 right-[15%] w-14 h-14 rounded-full bg-white/10 animate-float" style={{ animationDelay: '1s' }} />
        <div className="absolute bottom-10 left-[25%] w-16 h-16 rounded-full bg-white/10 animate-float" style={{ animationDelay: '0.5s' }} />
        <div className="absolute bottom-20 right-[30%] w-10 h-10 rounded-full bg-white/10 animate-float" style={{ animationDelay: '1.5s' }} />
        <div className="absolute top-1/2 left-[60%] w-24 h-24 rounded-full bg-white/5 animate-float" style={{ animationDelay: '2s' }} />
      </div>

      <div className="max-w-6xl mx-auto px-4 py-16 md:py-24 relative z-10">
        <div className="text-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="text-5xl md:text-6xl mb-4 block">🧋</span>
            <h1 className="text-4xl md:text-5xl font-bold font-[family-name:var(--font-fredoka)] mb-4">
              Bobatea Wiener Neustadt
            </h1>
            <p className="text-lg md:text-xl text-white/80 max-w-lg mx-auto mb-8">
              Natural Healthy Lifestyle - Bestelle deinen Lieblings-Bubble-Tea online!
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href="#categories"
                className="px-8 py-3 rounded-[var(--radius-md)] bg-white text-[var(--primary)] font-bold text-lg hover:shadow-lg transition-all duration-200 active:scale-[0.97]"
              >
                Jetzt bestellen
              </a>
              <Link
                href="/join"
                className="px-8 py-3 rounded-[var(--radius-md)] border-2 border-white/50 text-white font-bold text-lg hover:bg-white/10 transition-all duration-200"
              >
                Mitglied werden
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M0 40C240 80 480 0 720 40C960 80 1200 0 1440 40V80H0V40Z"
            fill="var(--background)"
          />
        </svg>
      </div>
    </section>
  )
}
