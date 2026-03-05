import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-2 md:col-span-1">
            <div className="font-bold text-xl bg-gradient-primary bg-clip-text text-transparent mb-2">
              ScriptAI
            </div>
            <p className="text-sm text-gray-500 leading-relaxed">
              Génère des scripts TikTok viraux en français grâce à l'IA.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-300 mb-3">Produit</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link href="/pricing" className="hover:text-gray-300 transition-colors">Tarifs</Link></li>
              <li><Link href="/app/generate" className="hover:text-gray-300 transition-colors">Générer</Link></li>
              <li><Link href="/signup" className="hover:text-gray-300 transition-colors">Essai gratuit</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-300 mb-3">Compte</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link href="/login" className="hover:text-gray-300 transition-colors">Connexion</Link></li>
              <li><Link href="/signup" className="hover:text-gray-300 transition-colors">Inscription</Link></li>
              <li><Link href="/app" className="hover:text-gray-300 transition-colors">Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-300 mb-3">Légal</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link href="/legal/mentions" className="hover:text-gray-300 transition-colors">Mentions légales</Link></li>
              <li><Link href="/legal/cgv" className="hover:text-gray-300 transition-colors">CGV</Link></li>
              <li><Link href="/legal/privacy" className="hover:text-gray-300 transition-colors">Confidentialité</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-600">
            © 2025 ScriptAI. Tous droits réservés.
          </p>
          <p className="text-xs text-gray-600">
            Propulsé par l'IA Anthropic Claude
          </p>
        </div>
      </div>
    </footer>
  )
}
