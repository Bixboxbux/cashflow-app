import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import CreditCounter from '@/components/CreditCounter'

export default async function DashboardPage() {
  const supabase = createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: recentScripts } = await supabase
    .from('scripts')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(3)

  const firstName = user.user_metadata?.full_name?.split(' ')[0] || 'Créateur'
  const isPro = profile?.plan === 'pro'

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-10">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">
            Bonjour, {firstName} 👋
          </h1>
          <p className="text-gray-400 mt-1">
            Prêt à créer du contenu viral aujourd'hui ?
          </p>
        </div>

        {/* Upgrade banner for free users */}
        {!isPro && profile && (
          <div className="mb-6 p-4 rounded-xl bg-gradient-card border border-primary/20 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-sm font-medium text-white">
                ⚡ Passe au plan Pro — générations illimitées
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                9,99€/mois · Historique complet · Export PDF
              </p>
            </div>
            <Link
              href="/pricing"
              className="px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-primary text-white hover:opacity-90 transition-all shadow-lg shadow-primary/20 shrink-0"
            >
              Voir les offres
            </Link>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6">
          {/* Left column */}
          <div className="md:col-span-2 space-y-6">
            {/* Generate CTA */}
            <div className="bg-card border border-border rounded-2xl p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center text-2xl">
                  ✨
                </div>
                <div className="flex-1">
                  <h2 className="text-lg font-semibold text-white">
                    Générer un script
                  </h2>
                  <p className="text-sm text-gray-400">
                    Crée ton prochain script TikTok viral en 10 secondes
                  </p>
                </div>
                <Link
                  href="/app/generate"
                  className="px-5 py-2.5 rounded-xl font-semibold text-sm bg-gradient-primary text-white hover:opacity-90 transition-all shadow-lg shadow-primary/20"
                >
                  Générer →
                </Link>
              </div>
            </div>

            {/* Recent scripts */}
            <div className="bg-card border border-border rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white">Derniers scripts</h2>
                <Link href="/app/history" className="text-sm text-primary hover:text-primary-light transition-colors">
                  Voir tout →
                </Link>
              </div>

              {recentScripts && recentScripts.length > 0 ? (
                <div className="space-y-3">
                  {recentScripts.map((script) => (
                    <div key={script.id} className="p-4 rounded-xl bg-background border border-border hover:border-primary/30 transition-all">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="text-xs px-2 py-0.5 rounded-md bg-card text-gray-400">{script.niche}</span>
                            <span className="text-xs px-2 py-0.5 rounded-md bg-card text-gray-400">{script.format}</span>
                            <span className="text-xs px-2 py-0.5 rounded-md bg-card text-gray-400">{script.duration}</span>
                          </div>
                          {script.subject && (
                            <p className="text-sm text-gray-300 truncate">{script.subject}</p>
                          )}
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(script.created_at).toLocaleDateString('fr-FR', {
                              day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'
                            })}
                          </p>
                        </div>
                        <button
                          onClick={() => navigator.clipboard.writeText(script.content)}
                          className="text-xs text-gray-500 hover:text-primary transition-colors shrink-0 p-1"
                          title="Copier"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p className="text-4xl mb-3">🎬</p>
                  <p className="text-sm">Aucun script pour l'instant.</p>
                  <Link href="/app/generate" className="text-sm text-primary hover:text-primary-light mt-1 inline-block">
                    Génère ton premier script →
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-4">
            {/* Credits */}
            {profile && (
              <CreditCounter
                remaining={isPro ? -1 : (profile.credits_remaining ?? 0)}
                plan={profile.plan ?? 'free'}
              />
            )}

            {/* Stats */}
            <div className="bg-card border border-border rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-gray-300 mb-4">Mes stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Scripts créés</span>
                  <span className="text-white font-medium">{recentScripts?.length ?? 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Plan actuel</span>
                  <span className={`font-medium capitalize ${isPro ? 'text-primary' : 'text-gray-300'}`}>
                    {profile?.plan ?? 'free'}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick links */}
            <div className="bg-card border border-border rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-gray-300 mb-3">Raccourcis</h3>
              <div className="space-y-2">
                <Link href="/app/generate" className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors py-1">
                  <span>✨</span> Nouveau script
                </Link>
                <Link href="/app/history" className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors py-1">
                  <span>📋</span> Historique complet
                </Link>
                <Link href="/pricing" className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors py-1">
                  <span>⚡</span> Voir les offres
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
