import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

export default async function HistoryPage() {
  const supabase = createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan')
    .eq('id', user.id)
    .single()

  const { data: scripts } = await supabase
    .from('scripts')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const isPro = profile?.plan === 'pro'

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Historique</h1>
            <p className="text-gray-400 mt-1">
              {scripts?.length ?? 0} script{(scripts?.length ?? 0) !== 1 ? 's' : ''} généré{(scripts?.length ?? 0) !== 1 ? 's' : ''}
            </p>
          </div>
          <Link
            href="/app/generate"
            className="px-4 py-2 rounded-xl text-sm font-medium bg-gradient-primary text-white hover:opacity-90 transition-all shadow-lg shadow-primary/20"
          >
            + Nouveau script
          </Link>
        </div>

        {!isPro && (
          <div className="mb-6 p-4 rounded-xl bg-gradient-card border border-primary/20 text-sm text-gray-300">
            <p>
              📦 L'historique complet est disponible avec le plan Pro.
              <Link href="/pricing" className="text-primary hover:text-primary-light ml-1 font-medium">
                Passer Pro →
              </Link>
            </p>
          </div>
        )}

        {scripts && scripts.length > 0 ? (
          <div className="space-y-4">
            {scripts.map((script) => (
              <ScriptHistoryCard key={script.id} script={script} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-gray-500">
            <p className="text-5xl mb-4">🎬</p>
            <p className="text-lg font-medium text-gray-400 mb-2">Aucun script pour l'instant</p>
            <p className="text-sm mb-6">Génère ton premier script TikTok viral !</p>
            <Link
              href="/app/generate"
              className="px-6 py-3 rounded-xl font-semibold text-sm bg-gradient-primary text-white hover:opacity-90 transition-all shadow-lg shadow-primary/20"
            >
              Générer mon premier script ✨
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

function ScriptHistoryCard({ script }: { script: Record<string, unknown> }) {
  const content = script.content as string
  const preview = content.substring(0, 200) + (content.length > 200 ? '…' : '')

  return (
    <div className="bg-card border border-border rounded-2xl p-5 hover:border-primary/30 transition-all group">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex flex-wrap gap-2">
          <span className="text-xs px-2 py-1 rounded-md bg-background text-gray-400">
            {script.niche as string}
          </span>
          <span className="text-xs px-2 py-1 rounded-md bg-background text-gray-400">
            {script.format as string}
          </span>
          <span className="text-xs px-2 py-1 rounded-md bg-background text-gray-400">
            {script.tone as string}
          </span>
          <span className="text-xs px-2 py-1 rounded-md bg-background text-gray-400">
            {script.duration as string}
          </span>
        </div>
        <span className="text-xs text-gray-500 shrink-0">
          {new Date(script.created_at as string).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </span>
      </div>

      {script.subject && (
        <p className="text-sm font-medium text-white mb-2">
          {script.subject as string}
        </p>
      )}

      <p className="text-sm text-gray-400 leading-relaxed mb-3 font-mono">{preview}</p>

      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => navigator.clipboard.writeText(script.content as string)}
          className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-background text-gray-400 hover:text-white border border-border hover:border-primary/50 transition-all"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          Copier
        </button>
      </div>
    </div>
  )
}
