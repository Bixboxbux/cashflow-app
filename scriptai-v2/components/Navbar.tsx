'use client'

import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import CreditCounter from './CreditCounter'
import type { User } from '@supabase/supabase-js'

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null)
  const [credits, setCredits] = useState<{ remaining: number; plan: string } | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('credits_remaining, plan')
          .eq('id', user.id)
          .single()
        if (profile) {
          setCredits({ remaining: profile.credits_remaining, plan: profile.plan })
        }
      }
    }
    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (!session?.user) setCredits(null)
    })
    return () => subscription.unsubscribe()
  }, [pathname])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <span className="bg-gradient-primary bg-clip-text text-transparent">ScriptAI</span>
          <span className="text-xs text-gray-500 font-normal hidden sm:inline">v2</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6">
          <Link href="/pricing" className="text-sm text-gray-400 hover:text-white transition-colors">
            Tarifs
          </Link>
          {user ? (
            <>
              <Link href="/app" className="text-sm text-gray-400 hover:text-white transition-colors">
                Dashboard
              </Link>
              <Link href="/app/generate" className="text-sm text-gray-400 hover:text-white transition-colors">
                Générer
              </Link>
              {credits && (
                <CreditCounter
                  remaining={credits.plan === 'pro' ? -1 : credits.remaining}
                  plan={credits.plan}
                  compact
                />
              )}
              <div className="relative">
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center text-xs font-bold">
                    {user.email?.[0]?.toUpperCase() ?? 'U'}
                  </div>
                </button>
                {menuOpen && (
                  <div className="absolute right-0 top-10 bg-card border border-border rounded-xl shadow-xl py-1 min-w-[160px]">
                    <Link href="/app" className="block px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-background transition-colors" onClick={() => setMenuOpen(false)}>
                      Mon compte
                    </Link>
                    <Link href="/app/history" className="block px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-background transition-colors" onClick={() => setMenuOpen(false)}>
                      Historique
                    </Link>
                    <hr className="my-1 border-border" />
                    <button onClick={handleSignOut} className="w-full text-left px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-background transition-colors">
                      Déconnexion
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm text-gray-400 hover:text-white transition-colors">
                Se connecter
              </Link>
              <Link
                href="/signup"
                className="px-4 py-2 rounded-xl text-sm font-medium bg-gradient-primary text-white hover:opacity-90 transition-all shadow-lg shadow-primary/20"
              >
                S'inscrire gratuitement
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          className="md:hidden text-gray-400 hover:text-white transition-colors"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {menuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-border bg-background/95 backdrop-blur-md">
          <div className="px-4 py-4 space-y-3">
            <Link href="/pricing" className="block text-sm text-gray-300 hover:text-white py-2" onClick={() => setMenuOpen(false)}>
              Tarifs
            </Link>
            {user ? (
              <>
                <Link href="/app" className="block text-sm text-gray-300 hover:text-white py-2" onClick={() => setMenuOpen(false)}>
                  Dashboard
                </Link>
                <Link href="/app/generate" className="block text-sm text-gray-300 hover:text-white py-2" onClick={() => setMenuOpen(false)}>
                  Générer un script
                </Link>
                <Link href="/app/history" className="block text-sm text-gray-300 hover:text-white py-2" onClick={() => setMenuOpen(false)}>
                  Historique
                </Link>
                <button onClick={handleSignOut} className="w-full text-left text-sm text-red-400 hover:text-red-300 py-2">
                  Déconnexion
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="block text-sm text-gray-300 hover:text-white py-2" onClick={() => setMenuOpen(false)}>
                  Se connecter
                </Link>
                <Link href="/signup" className="block w-full text-center py-3 rounded-xl text-sm font-medium bg-gradient-primary text-white" onClick={() => setMenuOpen(false)}>
                  S'inscrire gratuitement
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
