export function buildSystemPrompt(): string {
  return `You are ScriptAI, an expert TikTok scriptwriter who has studied viral content across all major niches. You understand pacing, psychological hooks, pattern interrupts, and the TikTok algorithm. You write punchy, conversational, authentic scripts that feel human — never corporate or robotic.`
}

export function buildUserPrompt(
  idea: string,
  niche: string,
  duration: string,
  tone: string
): string {
  const wordTargets: Record<string, string> = {
    '15s': '30–40 words',
    '30s': '70–90 words',
    '60s': '140–160 words',
  }

  return `Write a TikTok script for the following:

IDEA: ${idea}
NICHE: ${niche}
DURATION: ${duration} (target: ${wordTargets[duration]})
TONE: ${tone}

Return ONLY a valid JSON object with this exact structure (no markdown, no explanation outside JSON):
{
  "hook": "...",
  "development": ["beat 1...", "beat 2...", "beat 3..."],
  "insight": "...",
  "cta": "..."
}

Rules:
- Hook must be under 15 words, start with a bang (number, question, or bold claim)
- Development beats must be conversational, short sentences, max 2 lines each
- Insight must be memorable and tweetable
- CTA must feel natural, not forced
- Match the tone: ${tone}
- Write for spoken delivery, not reading`
}
