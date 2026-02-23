import { CVFormData } from '../types/cv';

const FREE_CV_LIMIT = 1;
const STORAGE_KEY = 'ats_cv_generator_uses';

export function getUsedCount(): number {
  return parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10);
}

export function getRemainingFreeUses(): number {
  return Math.max(0, FREE_CV_LIMIT - getUsedCount());
}

export function hasFreeUsesRemaining(): boolean {
  return getRemainingFreeUses() > 0;
}

export function incrementUseCount(): void {
  localStorage.setItem(STORAGE_KEY, String(getUsedCount() + 1));
}

function buildPrompt(data: CVFormData): string {
  const experiencesText = data.experiences
    .filter((e) => e.poste || e.entreprise)
    .map(
      (exp) => `
  • Poste : ${exp.poste}
  • Entreprise : ${exp.entreprise}
  • Période : ${exp.dateDebut} → ${exp.enPoste ? 'Présent' : exp.dateFin}
  • Description : ${exp.description || '(non renseigné)'}
`
    )
    .join('\n');

  const formationsText = data.formations
    .filter((f) => f.diplome || f.etablissement)
    .map(
      (f) => `
  • Diplôme : ${f.diplome}
  • Établissement : ${f.etablissement}
  • Année : ${f.annee}${f.mention ? `\n  • Mention : ${f.mention}` : ''}
`
    )
    .join('\n');

  return `Tu es un expert en rédaction de CV optimisés pour les ATS (Applicant Tracking Systems) et les recruteurs français.

Génère un CV professionnel et optimisé ATS en français, basé sur les informations ci-dessous.

═══════════════════════════════════════════
RÈGLES D'OPTIMISATION ATS (OBLIGATOIRES)
═══════════════════════════════════════════
1. Intègre naturellement les mots-clés du poste "${data.posteVise}" dans tout le CV
2. Utilise des en-têtes de sections ATS-standards : EXPÉRIENCE PROFESSIONNELLE, FORMATION, COMPÉTENCES, LANGUES
3. Commence chaque bullet point par un verbe d'action fort au passé (Développé, Géré, Piloté, Optimisé, Mis en place, Conçu, Coordonné, etc.)
4. Quantifie les réalisations avec des métriques concrètes quand les informations le permettent
5. Intègre le jargon technique du secteur "${data.secteurActivite || 'concerné'}"
6. Format texte pur uniquement — pas de tableaux, colonnes ou éléments graphiques
7. Enrichis les descriptions des expériences en restant fidèle aux faits fournis

═══════════════════════════════════════════
INFORMATIONS DU CANDIDAT
═══════════════════════════════════════════
Nom complet : ${data.prenom} ${data.nom}
Email : ${data.email}
Téléphone : ${data.telephone}
Localisation : ${data.localisation}
${data.linkedin ? `LinkedIn : ${data.linkedin}` : ''}

POSTE VISÉ : ${data.posteVise}
${data.secteurActivite ? `SECTEUR : ${data.secteurActivite}` : ''}

═══════════════════════════════════════════
RÉSUMÉ PROFESSIONNEL (à enrichir)
═══════════════════════════════════════════
${data.resumeProfessionnel || '(Non renseigné — génère un résumé cohérent avec les expériences)'}

═══════════════════════════════════════════
EXPÉRIENCES PROFESSIONNELLES
═══════════════════════════════════════════
${experiencesText || '(Non renseigné)'}

═══════════════════════════════════════════
COMPÉTENCES
═══════════════════════════════════════════
Compétences techniques : ${data.competencesTechniques || '(Non renseigné)'}
Compétences comportementales : ${data.competencesGenerales || '(Non renseigné)'}

═══════════════════════════════════════════
FORMATION
═══════════════════════════════════════════
${formationsText || '(Non renseigné)'}

Langues : ${data.langues || '(Non renseigné)'}
${data.certifications ? `Certifications / Formations complémentaires : ${data.certifications}` : ''}

═══════════════════════════════════════════
FORMAT DE SORTIE ATTENDU
═══════════════════════════════════════════
Génère le CV COMPLET en respectant cet ordre et ce format :

${data.prenom.toUpperCase()} ${data.nom.toUpperCase()}
[Contact : email | téléphone | localisation${data.linkedin ? ' | LinkedIn' : ''}]

─────────────────────────────────────────
RÉSUMÉ PROFESSIONNEL
─────────────────────────────────────────
[3-4 lignes percutantes avec les mots-clés du poste "${data.posteVise}"]

─────────────────────────────────────────
EXPÉRIENCE PROFESSIONNELLE
─────────────────────────────────────────
[Expériences en ordre chronologique inverse]
[Pour chaque poste : TITRE DU POSTE — Entreprise | Période]
[• Bullet points commençant par verbes d'action]

─────────────────────────────────────────
COMPÉTENCES
─────────────────────────────────────────
Techniques : [liste séparée par • ]
Outils & Logiciels : [si applicable]
Soft Skills : [liste séparée par • ]

─────────────────────────────────────────
FORMATION
─────────────────────────────────────────
[Diplôme — Établissement | Année${data.formations.some((f) => f.mention) ? ' | Mention' : ''}]

─────────────────────────────────────────
LANGUES
─────────────────────────────────────────
[Langue — Niveau]

${data.certifications ? `─────────────────────────────────────────\nCERTIFICATIONS\n─────────────────────────────────────────\n[Liste des certifications]` : ''}

Génère uniquement le CV, sans commentaires ni explication avant ou après.`;
}

export async function generateCV(
  formData: CVFormData,
  onChunk: (text: string) => void,
  onComplete: () => void,
  onError: (error: string) => void
): Promise<void> {
  const prompt = buildPrompt(formData);

  try {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({ error: `Erreur ${response.status}` }));
      throw new Error(err.error || `Erreur serveur ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('Impossible de lire la réponse du serveur.');

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const payload = line.slice(6).trim();
        if (payload === '[DONE]') {
          onComplete();
          return;
        }
        try {
          const parsed = JSON.parse(payload);
          if (parsed.text) {
            onChunk(parsed.text);
          } else if (parsed.error) {
            onError(parsed.error);
            return;
          }
        } catch {
          // Skip malformed SSE frames
        }
      }
    }

    onComplete();
  } catch (error) {
    onError(error instanceof Error ? error.message : 'Erreur inconnue lors de la génération.');
  }
}
