import { createServiceClient } from '@/lib/supabase/server'

export async function checkCredits(userId: string): Promise<{
  canGenerate: boolean
  creditsRemaining: number
  reason?: string
}> {
  const supabase = createServiceClient()

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('plan, credits_remaining, credits_reset_at')
    .eq('id', userId)
    .single()

  if (error || !profile) {
    return { canGenerate: false, creditsRemaining: 0, reason: 'Profil introuvable' }
  }

  // Pro plan → always OK
  if (profile.plan === 'pro') {
    return { canGenerate: true, creditsRemaining: -1 }
  }

  // Free plan → check daily reset
  if (profile.plan === 'free') {
    const now = new Date()
    const today = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Paris' }))
    today.setHours(0, 0, 0, 0)

    const resetAt = profile.credits_reset_at ? new Date(profile.credits_reset_at) : null

    if (!resetAt || resetAt < today) {
      // Reset credits
      await supabase
        .from('profiles')
        .update({
          credits_remaining: 3,
          credits_reset_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId)

      return { canGenerate: true, creditsRemaining: 3 }
    }

    if (profile.credits_remaining <= 0) {
      return {
        canGenerate: false,
        creditsRemaining: 0,
        reason: 'Limite quotidienne atteinte. Réessaie demain ou passe au plan Pro.',
      }
    }

    return { canGenerate: true, creditsRemaining: profile.credits_remaining }
  }

  // Starter pack → check remaining credits
  if (profile.plan === 'starter') {
    if (profile.credits_remaining <= 0) {
      return {
        canGenerate: false,
        creditsRemaining: 0,
        reason: 'Crédits épuisés. Achète un nouveau pack ou passe au plan Pro.',
      }
    }
    return { canGenerate: true, creditsRemaining: profile.credits_remaining }
  }

  return { canGenerate: false, creditsRemaining: 0, reason: 'Plan inconnu' }
}

export async function deductCredit(userId: string): Promise<number> {
  const supabase = createServiceClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan, credits_remaining')
    .eq('id', userId)
    .single()

  if (!profile) return 0

  // Pro users don't consume credits
  if (profile.plan === 'pro') return -1

  const newCredits = Math.max(0, profile.credits_remaining - 1)

  await supabase
    .from('profiles')
    .update({
      credits_remaining: newCredits,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)

  return newCredits
}

export async function getCreditsDisplay(userId: string): Promise<{
  remaining: number
  plan: string
  label: string
}> {
  const supabase = createServiceClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan, credits_remaining')
    .eq('id', userId)
    .single()

  if (!profile) return { remaining: 0, plan: 'free', label: '0 crédit' }

  if (profile.plan === 'pro') {
    return { remaining: -1, plan: 'pro', label: '∞ crédits' }
  }

  const label =
    profile.credits_remaining === 1
      ? '1 crédit'
      : `${profile.credits_remaining} crédits`

  return { remaining: profile.credits_remaining, plan: profile.plan, label }
}
