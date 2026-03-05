'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import PricingCard from '@/components/PricingCard'

export default function PricingPage() {
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null)
  const router = useRouter()

  const handleCheckout = async (priceType: 'pro' | 'starter') => {
    setLoadingPlan(priceType)

    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceType }),
      })

      const data = await response.json()

      if (response.status === 401) {
        router.push('/login?next=/pricing')
        return
      }

      if (data.url) {
        window.location.href = data.url
      }
    } catch {
      console.error('Checkout error')
    } finally {
      setLoadingPlan(null)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">
            Des tarifs simples et transparents
          </h1>
          <p className="text-xl text-gray-400 max-w-xl mx-auto">
            Commence gratuitement, passe au Pro quand tu es prêt.
          </p>
        </div>

        {/* Pricing cards */}
        <div className="grid md:grid-cols-3 gap-6 items-start">
          <PricingCard
            name="Gratuit"
            price={0}
            description="Pour tester ScriptAI"
            features={[
              '3 générations par jour',
              'Toutes les niches et formats',
              'Accès au générateur',
              'Reset quotidien automatique',
            ]}
            cta="Commencer gratuitement"
            ctaHref="/signup"
          />

          <PricingCard
            name="Pro"
            price={9.99}
            period="mois"
            description="Pour les créateurs sérieux"
            features={[
              'Générations illimitées',
              'Historique complet',
              'Export PDF',
              'Accès prioritaire aux nouvelles fonctionnalités',
              'Support prioritaire',
            ]}
            cta={loadingPlan === 'pro' ? 'Redirection…' : 'Passer Pro'}
            ctaHref="#"
            highlighted
            badge="Le plus populaire"
          />

          <PricingCard
            name="Pack Starter"
            price={4.99}
            description="Pour tester sans engagement"
            features={[
              '20 crédits à vie',
              'Sans abonnement',
              'Sans expiration',
              'Toutes les niches et formats',
            ]}
            cta={loadingPlan === 'starter' ? 'Redirection…' : 'Acheter le pack'}
            ctaHref="#"
          />
        </div>

        {/* FAQ */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-white text-center mb-8">Questions fréquentes</h2>
          <div className="max-w-2xl mx-auto space-y-4">
            {[
              {
                q: 'Puis-je annuler mon abonnement Pro ?',
                a: 'Oui, à tout moment depuis ton espace client. L\'accès Pro reste actif jusqu\'à la fin de la période facturée.',
              },
              {
                q: 'Les 20 crédits du Pack Starter expirent-ils ?',
                a: 'Non, tes crédits sont valables sans limite de temps. Utilise-les quand tu veux.',
              },
              {
                q: 'Quels moyens de paiement sont acceptés ?',
                a: 'Carte bancaire (Visa, Mastercard, Amex) via Stripe. Paiement 100% sécurisé.',
              },
              {
                q: 'Les scripts générés sont-ils uniques ?',
                a: 'Oui, chaque script est généré à la demande par l\'IA en fonction de tes paramètres.',
              },
            ].map((item, i) => (
              <div key={i} className="bg-card border border-border rounded-xl p-5">
                <h3 className="font-semibold text-white mb-2">{item.q}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Use onclick handlers for paid plans */}
        <script dangerouslySetInnerHTML={{ __html: '' }} />
      </div>
    </div>
  )
}
