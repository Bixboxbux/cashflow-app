import Link from 'next/link'
import PricingCard from '@/components/PricingCard'

export default function LandingPage() {
  return (
    <div className="bg-background">
      {/* HERO */}
      <section className="relative overflow-hidden px-4 py-20 md:py-32 text-center">
        {/* Background glow */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/10 blur-[120px] rounded-full" />
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6">
            ✨ Propulsé par Claude (Anthropic)
          </div>

          <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight mb-6">
            Génère des scripts TikTok
            <span className="block bg-gradient-primary bg-clip-text text-transparent">
              viraux en 10 secondes
            </span>
          </h1>

          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Hooks percutants, montage guidé, CTA optimisés — l'IA crée le script,
            tu n'as plus qu'à appuyer sur Rec.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/signup"
              className="px-8 py-4 rounded-xl font-bold text-white text-lg bg-gradient-primary hover:opacity-90 transition-all shadow-xl shadow-primary/25 w-full sm:w-auto"
            >
              Essayer gratuitement ✨
            </Link>
            <Link
              href="/app/generate"
              className="px-8 py-4 rounded-xl font-medium text-gray-300 text-lg bg-card border border-border hover:border-primary/50 hover:text-white transition-all w-full sm:w-auto"
            >
              Voir une démo →
            </Link>
          </div>

          <p className="text-sm text-gray-500 mt-4">
            3 scripts gratuits par jour · Sans carte bancaire
          </p>
        </div>

        {/* Mock preview */}
        <div className="max-w-2xl mx-auto mt-16">
          <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-2xl shadow-black/50">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-background/50">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <div className="w-3 h-3 rounded-full bg-green-500/60" />
              </div>
              <span className="text-xs text-gray-500 ml-2">Script généré — IA & Tech · 60 secondes</span>
            </div>
            <div className="p-5 text-left font-mono text-sm space-y-2">
              <p className="text-primary font-bold">🎬 HOOK (0-3s)</p>
              <p className="text-gray-300">95% des gens utilisent ChatGPT de la mauvaise façon — et perdent des heures.</p>
              <p className="text-primary font-bold mt-3">📝 CORPS DU SCRIPT</p>
              <p className="text-gray-300">(3s) Voici les 3 erreurs que tu fais sûrement...</p>
              <p className="text-gray-500 text-xs">[Coupe sur liste à l'écran]</p>
              <p className="text-gray-300">(20s) Erreur n°1 : tu lui poses des questions trop vagues...</p>
              <p className="text-primary font-bold mt-3">🎯 CTA</p>
              <p className="text-gray-300">Follow pour les 10 prompts qui changent tout 👇</p>
            </div>
          </div>
        </div>
      </section>

      {/* SOCIAL PROOF */}
      <section className="py-12 border-y border-border/50">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-gray-500 text-sm mb-6">Déjà utilisé par des créateurs de contenu</p>
          <div className="flex flex-wrap justify-center gap-8">
            {[
              { value: '500+', label: 'créateurs actifs' },
              { value: '10 000+', label: 'scripts générés' },
              { value: '4.9/5', label: 'satisfaction' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">
              Comment ça marche ?
            </h2>
            <p className="text-gray-400">3 étapes, 10 secondes chrono</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                icon: '🎯',
                title: 'Choisis ta niche',
                desc: 'Sélectionne ton domaine parmi 10 niches : IA, Business, Fitness, Finance et plus encore.',
              },
              {
                step: '02',
                icon: '⚙️',
                title: 'Configure ton script',
                desc: 'Choisis le format (face cam, voix off…), le ton et la durée. Ajoute un sujet si tu en as un.',
              },
              {
                step: '03',
                icon: '🎬',
                title: 'Copie et filme',
                desc: 'Ton script est prêt en quelques secondes. Copie, ouvre ton appli TikTok et tourne.',
              },
            ].map((item) => (
              <div key={item.step} className="relative text-center group">
                <div className="w-16 h-16 rounded-2xl bg-gradient-card border border-primary/20 flex items-center justify-center text-3xl mx-auto mb-4 group-hover:scale-105 transition-transform">
                  {item.icon}
                </div>
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 text-xs font-bold text-primary/60">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* EXAMPLE SCRIPT */}
      <section className="py-20 px-4 bg-card/30">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-white mb-4">Exemple de script généré</h2>
            <p className="text-gray-400">Niche : Finance · Format : Face caméra · Ton : Éducatif · Durée : 60s</p>
          </div>

          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-border bg-background/50 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-gray-400">Script prêt à l'emploi</span>
            </div>
            <div className="p-6 font-mono text-sm space-y-4">
              <div>
                <p className="text-primary font-bold mb-1">🎬 HOOK (0-3s)</p>
                <p className="text-gray-200">Si t'as moins de 30 ans et que t'as pas encore ça, tu rates des milliers d'euros par an.</p>
              </div>
              <div>
                <p className="text-primary font-bold mb-1">📝 CORPS DU SCRIPT</p>
                <p className="text-gray-300">(3s) Je parle du Plan Épargne Actions. En 2024, la plupart des jeunes ne savent même pas ce que c'est.</p>
                <p className="text-gray-500 text-xs mt-1">[Coupe — infographie PEA à l'écran]</p>
                <p className="text-gray-300 mt-2">(15s) La règle numéro 1 : tu investis régulièrement, même 50€/mois. Les intérêts composés font le reste.</p>
                <p className="text-gray-500 text-xs mt-1">[Graphique de croissance]</p>
                <p className="text-gray-300 mt-2">(35s) En 20 ans, 50€/mois à 7% de rendement moyen = plus de 26 000€. Zéro impôt après 5 ans.</p>
              </div>
              <div>
                <p className="text-primary font-bold mb-1">🎯 CTA</p>
                <p className="text-gray-200">Follow si tu veux que je t'explique comment ouvrir ton PEA en 10 minutes 👇</p>
              </div>
              <div className="pt-2 border-t border-border">
                <p className="text-primary font-bold mb-1">💡 NOTES DE MONTAGE</p>
                <p className="text-gray-400 text-xs">Texte à l'écran : chiffres clés en grand · Musique : lofi calme et focus · Transitions : coupes franches · Conseil : poste entre 18h et 21h pour maximiser la portée</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">Tarifs simples</h2>
            <p className="text-gray-400">Commence gratuitement, évolue à ton rythme</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 items-start">
            <PricingCard
              name="Gratuit"
              price={0}
              description="Pour découvrir"
              features={['3 scripts/jour', 'Toutes les niches', 'Accès immédiat']}
              cta="Commencer gratuitement"
              ctaHref="/signup"
            />
            <PricingCard
              name="Pro"
              price={9.99}
              period="mois"
              description="Pour créer sans limite"
              features={['Scripts illimités', 'Historique complet', 'Export PDF', 'Support prioritaire']}
              cta="Passer Pro"
              ctaHref="/pricing"
              highlighted
              badge="Recommandé"
            />
            <PricingCard
              name="Pack Starter"
              price={4.99}
              description="Sans engagement"
              features={['20 crédits', 'Sans expiration', 'Paiement unique']}
              cta="Acheter le pack"
              ctaHref="/pricing"
            />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 px-4 bg-card/30">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-10">Questions fréquentes</h2>

          <div className="space-y-4">
            {[
              {
                q: "C'est quoi ScriptAI ?",
                a: "ScriptAI est un générateur de scripts TikTok alimenté par l'IA. En quelques secondes, il crée des scripts viraux adaptés à ta niche, ton format et ton style.",
              },
              {
                q: 'Est-ce que les scripts sont uniques ?',
                a: "Oui. Chaque script est généré à la demande par l'IA. Deux utilisateurs avec les mêmes paramètres obtiendront des scripts différents.",
              },
              {
                q: 'Ça marche pour quelle plateforme ?',
                a: "Principalement TikTok, mais les scripts fonctionnent très bien pour Instagram Reels et YouTube Shorts.",
              },
              {
                q: 'Comment sont générés les scripts ?',
                a: "ScriptAI utilise Claude, le modèle IA d'Anthropic, entraîné avec un prompt expert en création de contenu TikTok francophone.",
              },
              {
                q: 'Je peux annuler mon abonnement Pro ?',
                a: "Oui, à tout moment depuis ton espace client Stripe. Aucun engagement, aucun frais caché.",
              },
              {
                q: 'Est-ce que je garde mes scripts après annulation ?',
                a: "L'historique est accessible tant que tu es connecté. Après annulation du Pro, tu repasses en plan Gratuit (3 scripts/jour).",
              },
            ].map((item, i) => (
              <details key={i} className="group bg-card border border-border rounded-xl overflow-hidden">
                <summary className="flex items-center justify-between px-5 py-4 cursor-pointer text-white font-medium list-none hover:text-primary transition-colors">
                  {item.q}
                  <svg className="w-4 h-4 text-gray-400 group-open:rotate-180 transition-transform shrink-0 ml-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </summary>
                <div className="px-5 pb-4 text-sm text-gray-400 leading-relaxed border-t border-border/50 pt-4">
                  {item.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-20 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Prêt à créer ton prochain viral ?
          </h2>
          <p className="text-gray-400 mb-8 text-lg">
            Rejoins les créateurs qui génèrent des scripts professionnels en quelques secondes.
          </p>
          <Link
            href="/signup"
            className="inline-block px-10 py-4 rounded-xl font-bold text-white text-lg bg-gradient-primary hover:opacity-90 transition-all shadow-xl shadow-primary/25"
          >
            Créer mon compte gratuit ✨
          </Link>
          <p className="text-sm text-gray-500 mt-4">
            Gratuit · Sans carte bancaire · 3 scripts dès maintenant
          </p>
        </div>
      </section>
    </div>
  )
}
