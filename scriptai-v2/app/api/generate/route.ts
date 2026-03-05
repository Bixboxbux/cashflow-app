import { NextRequest, NextResponse } from 'next/server'
import { anthropic, SYSTEM_PROMPT, buildUserPrompt } from '@/lib/anthropic'
import { createClient } from '@/lib/supabase/server'
import { checkCredits, deductCredit } from '@/lib/credits'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { niche, format, tone, duration, subject } = body

    // Validate required fields
    if (!niche || !format || !tone || !duration) {
      return NextResponse.json(
        { error: 'Paramètres manquants. Remplis tous les champs obligatoires.' },
        { status: 400 }
      )
    }

    // Check authentication (optional for MVP — allows unauthenticated use)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    let creditsRemaining = 1

    if (user) {
      // Check credits for authenticated users
      const creditCheck = await checkCredits(user.id)
      if (!creditCheck.canGenerate) {
        return NextResponse.json(
          { error: creditCheck.reason || 'Crédits insuffisants.' },
          { status: 403 }
        )
      }
      creditsRemaining = creditCheck.creditsRemaining
    }

    // Build prompt
    const userPrompt = buildUserPrompt({ niche, format, tone, duration, subject })

    // Call Anthropic API with streaming for robustness
    const stream = await anthropic.messages.stream({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userPrompt }],
    })

    const response = await stream.getFinalMessage()
    const scriptContent = response.content[0].type === 'text' ? response.content[0].text : ''

    if (!scriptContent) {
      return NextResponse.json(
        { error: 'La génération a échoué. Réessaie.' },
        { status: 500 }
      )
    }

    let scriptId: string | undefined

    // Save script and deduct credit for authenticated users
    if (user) {
      // Save to database
      const { data: savedScript } = await supabase
        .from('scripts')
        .insert({
          user_id: user.id,
          niche,
          format,
          tone,
          duration,
          subject: subject || null,
          content: scriptContent,
        })
        .select('id')
        .single()

      scriptId = savedScript?.id

      // Deduct credit
      const newCredits = await deductCredit(user.id)
      creditsRemaining = newCredits
    }

    return NextResponse.json({
      script: scriptContent,
      scriptId,
      creditsRemaining,
    })
  } catch (error) {
    console.error('Generate error:', error)

    if (error instanceof Error) {
      // Anthropic API errors
      if (error.message.includes('API key')) {
        return NextResponse.json(
          { error: 'Erreur de configuration. Contacte le support.' },
          { status: 500 }
        )
      }
    }

    return NextResponse.json(
      { error: 'Une erreur inattendue est survenue. Réessaie.' },
      { status: 500 }
    )
  }
}
