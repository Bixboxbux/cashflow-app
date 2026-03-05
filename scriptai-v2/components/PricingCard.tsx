'use client'

import Link from 'next/link'

interface PricingCardProps {
  name: string
  price: number
  period?: string
  description: string
  features: string[]
  cta: string
  ctaHref: string
  highlighted?: boolean
  badge?: string
}

export default function PricingCard({
  name,
  price,
  period,
  description,
  features,
  cta,
  ctaHref,
  highlighted = false,
  badge,
}: PricingCardProps) {
  return (
    <div className={`relative flex flex-col rounded-2xl border p-6 transition-all ${
      highlighted
        ? 'border-primary bg-gradient-card shadow-xl shadow-primary/10 scale-105'
        : 'border-border bg-card hover:border-primary/30'
    }`}>
      {badge && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-gradient-primary text-white shadow-lg">
            {badge}
          </span>
        </div>
      )}

      <div className="mb-6">
        <h3 className="text-lg font-bold text-white mb-1">{name}</h3>
        <p className="text-sm text-gray-400">{description}</p>
      </div>

      <div className="mb-6">
        <div className="flex items-baseline gap-1">
          <span className="text-4xl font-bold text-white">{price === 0 ? 'Gratuit' : `${price}€`}</span>
          {period && price > 0 && (
            <span className="text-gray-400 text-sm">/{period}</span>
          )}
        </div>
      </div>

      <ul className="space-y-3 mb-8 flex-1">
        {features.map((f, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
            <svg className="w-4 h-4 text-primary mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            {f}
          </li>
        ))}
      </ul>

      <Link
        href={ctaHref}
        className={`w-full text-center py-3 rounded-xl font-semibold text-sm transition-all ${
          highlighted
            ? 'bg-gradient-primary text-white hover:opacity-90 shadow-lg shadow-primary/25'
            : 'bg-background border border-border text-gray-300 hover:border-primary/50 hover:text-white'
        }`}
      >
        {cta}
      </Link>
    </div>
  )
}
