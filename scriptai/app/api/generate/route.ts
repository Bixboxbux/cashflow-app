import Anthropic from '@anthropic-ai/sdk'
import { buildSystemPrompt, buildUserPrompt } from '@/lib/prompts'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

const VALID_NICHES = [
  'Motivation',
  'Finance & Money',
  'Tech & AI',
  'Fitness',
  'Relationships',
  'Productivity',
  'Gaming',
  'Fashion & Beauty',
  'Food',
  'Travel',
  'Business & Entrepreneurship',
  'Self-improvement',
  'Humor & Memes',
]

const VALID_DURATIONS = ['15s', '30s', '60s']
const VALID_TONES = ['Entertaining', 'Educational', 'Inspirational', 'Controversial']

function sanitizeInput(input: string): string {
  return input
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .trim()
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { idea, niche, duration, tone } = body

    // Validate all fields
    if (!idea || !niche || !duration || !tone) {
      return new Response(
        JSON.stringify({ error: 'All fields are required.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const sanitizedIdea = sanitizeInput(String(idea))

    if (!sanitizedIdea || sanitizedIdea.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Video idea cannot be empty.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    if (sanitizedIdea.length > 300) {
      return new Response(
        JSON.stringify({ error: 'Video idea must be 300 characters or less.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    if (!VALID_NICHES.includes(niche)) {
      return new Response(
        JSON.stringify({ error: 'Invalid niche selected.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    if (!VALID_DURATIONS.includes(duration)) {
      return new Response(
        JSON.stringify({ error: 'Invalid duration selected.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    if (!VALID_TONES.includes(tone)) {
      return new Response(
        JSON.stringify({ error: 'Invalid tone selected.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const stream = await client.messages.stream({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      system: buildSystemPrompt(),
      messages: [
        {
          role: 'user',
          content: buildUserPrompt(sanitizedIdea, niche, duration, tone),
        },
      ],
    })

    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            if (
              chunk.type === 'content_block_delta' &&
              chunk.delta.type === 'text_delta'
            ) {
              controller.enqueue(new TextEncoder().encode(chunk.delta.text))
            }
          }
          controller.close()
        } catch (err) {
          controller.error(err)
        }
      },
    })

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
        'Cache-Control': 'no-cache',
        'X-Accel-Buffering': 'no',
      },
    })
  } catch (error: unknown) {
    console.error('Generate API error:', error)

    if (error && typeof error === 'object' && 'status' in error) {
      const apiError = error as { status: number; message?: string }
      if (apiError.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Too many requests, please wait 30 seconds.' }),
          { status: 429, headers: { 'Content-Type': 'application/json' } }
        )
      }
    }

    return new Response(
      JSON.stringify({ error: 'Failed to generate script. Please try again.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
