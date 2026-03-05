'use client'

import Link from 'next/link'

interface CreditCounterProps {
  remaining: number
  plan: string
  compact?: boolean
}

export default function CreditCounter({ remaining, plan, compact = false }: CreditCounterProps) {
  const isPro = plan === 'pro'
  const isLow = !isPro && remaining <= 1
  const isEmpty = !isPro && remaining <= 0

  if (compact) {
    return (
      <Link href="/pricing" className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
        isPro
          ? 'bg-gradient-primary text-white'
          : isEmpty
          ? 'bg-red-500/20 text-red-400 border border-red-500/30'
          : isLow
          ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
          : 'bg-card border border-border text-gray-300 hover:border-primary/50'
      }`}>
        {isPro ? (
          <>
            <span>⚡</span>
            <span>Pro</span>
          </>
        ) : (
          <>
            <span>{isEmpty ? '⚠️' : '🎯'}</span>
            <span>{remaining} crédit{remaining !== 1 ? 's' : ''}</span>
          </>
        )}
      </Link>
    )
  }

  return (
    <div className={`flex items-center gap-3 p-4 rounded-xl border ${
      isPro
        ? 'bg-gradient-card border-primary/20'
        : isEmpty
        ? 'bg-red-500/10 border-red-500/20'
        : isLow
        ? 'bg-yellow-500/10 border-yellow-500/20'
        : 'bg-card border-border'
    }`}>
      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
        isPro ? 'bg-gradient-primary' : 'bg-background'
      }`}>
        {isPro ? '⚡' : isEmpty ? '⚠️' : '🎯'}
      </div>
      <div className="flex-1">
        <div className="flex items-baseline gap-2">
          <span className={`text-2xl font-bold ${
            isPro ? 'text-primary' : isEmpty ? 'text-red-400' : isLow ? 'text-yellow-400' : 'text-white'
          }`}>
            {isPro ? '∞' : remaining}
          </span>
          <span className="text-sm text-gray-400">
            {isPro ? 'générations illimitées' : `crédit${remaining !== 1 ? 's' : ''} restant${remaining !== 1 ? 's' : ''}`}
          </span>
        </div>
        <p className="text-xs text-gray-500 mt-0.5">
          {isPro
            ? 'Plan Pro actif'
            : plan === 'starter'
            ? 'Pack Starter — crédits sans expiration'
            : 'Plan Gratuit — reset quotidien à minuit'}
        </p>
      </div>
      {!isPro && (
        <Link
          href="/pricing"
          className="text-xs font-medium text-primary hover:text-primary-light transition-colors shrink-0"
        >
          Passer Pro →
        </Link>
      )}
    </div>
  )
}
