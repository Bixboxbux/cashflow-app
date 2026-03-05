import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'ScriptAI — Générateur de Scripts TikTok par IA',
  description:
    'Génère des scripts TikTok viraux en français en quelques secondes grâce à l\'intelligence artificielle. Hooks percutants, montage guidé, 100% gratuit pour commencer.',
  keywords: 'script tiktok, générateur script, IA, viral, créateur contenu, français',
  authors: [{ name: 'ScriptAI' }],
  openGraph: {
    title: 'ScriptAI — Générateur de Scripts TikTok par IA',
    description: 'Génère des scripts TikTok viraux en français en quelques secondes.',
    type: 'website',
    locale: 'fr_FR',
  },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'ScriptAI',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#8b5cf6',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <head>
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </head>
      <body className={`${inter.className} bg-background text-white min-h-screen flex flex-col`}>
        <Navbar />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}
