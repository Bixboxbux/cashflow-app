import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ScriptAI — Generate Viral TikTok Scripts with AI',
  description:
    'Describe your idea, pick your niche, get a complete TikTok script in seconds.',
  keywords: 'TikTok script generator, AI script, viral TikTok, content creator, ScriptAI',
  authors: [{ name: 'ScriptAI' }],
  openGraph: {
    title: 'ScriptAI — Generate Viral TikTok Scripts with AI',
    description:
      'Describe your idea, pick your niche, get a complete TikTok script in seconds.',
    type: 'website',
    locale: 'en_US',
    siteName: 'ScriptAI',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ScriptAI — Generate Viral TikTok Scripts with AI',
    description:
      'Describe your idea, pick your niche, get a complete TikTok script in seconds.',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ backgroundColor: '#0a0a0f', minHeight: '100vh' }}>
        {children}
      </body>
    </html>
  )
}
