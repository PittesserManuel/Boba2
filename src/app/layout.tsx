import type { Metadata } from 'next'
import { Fredoka, Nunito } from 'next/font/google'
import './globals.css'

const fredoka = Fredoka({
  variable: '--font-fredoka',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
})

const nunito = Nunito({
  variable: '--font-nunito',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
})

export const metadata: Metadata = {
  title: 'Bobatea Wiener Neustadt | Bubble Tea bestellen',
  description:
    'Bestelle deinen Lieblings-Bubble-Tea online bei Bobatea Wiener Neustadt. Frische Zutaten, hausgemachte Sirups und authentische asiatische Teekultur.',
  keywords: ['Bubble Tea', 'Bobatea', 'Wiener Neustadt', 'Bestellen', 'Boba'],
  openGraph: {
    title: 'Bobatea Wiener Neustadt',
    description: 'Dein Bubble Tea Erlebnis - jetzt online bestellen!',
    type: 'website',
    locale: 'de_AT',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="de">
      <body className={`${fredoka.variable} ${nunito.variable} antialiased`}>
        {children}
      </body>
    </html>
  )
}
