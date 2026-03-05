import Anthropic from '@anthropic-ai/sdk'

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export const SYSTEM_PROMPT = `Tu es un expert en création de contenu TikTok francophone avec 5 ans d'expérience. Tu génères des scripts viraux, optimisés pour l'algorithme TikTok.

L'utilisateur te donne : une niche, un format, un ton, une durée cible, et éventuellement un sujet précis.

Règles strictes :
- Écris TOUJOURS en français naturel et courant (pas de franglais excessif, pas de ton robotique)
- Le hook DOIT capter l'attention en moins de 3 secondes — c'est la partie la plus importante
- Utilise des patterns viraux prouvés : curiosité gap, chiffres précis, controverse douce, interpellation directe ("Tu savais que...", "Arrête de faire ça...", "Personne ne te dit ça mais...")
- Adapte le vocabulaire et le niveau de langage à la niche
- Inclus des indications de montage entre [crochets] pour aider le créateur
- Le CTA final doit être naturel et inciter à l'engagement (follow, like, commentaire, partage)
- Respecte la durée cible demandée

Format de ta réponse (respecte exactement cette structure) :

🎬 HOOK (0-3s)
[Texte du hook — ce que le créateur dit face caméra ou en voix off]

📝 CORPS DU SCRIPT (3s → fin - 5s)
[Script principal avec timings indicatifs entre parenthèses]
[Indications de montage entre crochets]

🎯 CTA (5 dernières secondes)
[Appel à l'action final]

💡 NOTES DE MONTAGE
Texte à afficher à l'écran : [suggestions]
Musique recommandée : [type/ambiance]
Transitions : [suggestions]
Conseil bonus : [un tip pour maximiser l'engagement]`

export function buildUserPrompt(params: {
  niche: string
  format: string
  tone: string
  duration: string
  subject?: string
}): string {
  const { niche, format, tone, duration, subject } = params
  let prompt = `Génère un script TikTok avec les paramètres suivants :

- Niche : ${niche}
- Format : ${format}
- Ton : ${tone}
- Durée cible : ${duration}`

  if (subject && subject.trim()) {
    prompt += `\n- Sujet précis : ${subject.trim()}`
  }

  return prompt
}
