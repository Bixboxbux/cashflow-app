import type { Flaw } from '@/types/game';

// Table de Flaws tirées à l'Éveil.
//
// Une Flaw n'est JAMAIS un -1 cosmétique : chacune porte des `forbids`,
// des interdits mécaniques que les scènes consultent (kind: 'flawForbids').
// Conséquence : une nouvelle Flaw qui interdit `kill` ferme automatiquement
// TOUS les choix de mise à mort du jeu, présents et futurs.
//
// Règle canon : plus la Flaw est sévère, plus l'Aspect qu'elle accompagne
// a de potentiel. Les Flaws de sévérité 3 sont rares et lourdes à porter.

export interface FlawDef extends Flaw {
  weight: number;
}

export const FLAWS: FlawDef[] = [
  // ——————————————————————— INTERDIT : TUER ———————————————————————
  {
    id: 'cannot_kill',
    name: 'Ne peut pas tuer',
    description:
      "Quelque chose en toi se refuse absolument à donner la mort. Les choix de mise à mort te sont fermés — il te faudra survivre autrement, toujours.",
    severity: 3,
    forbids: ['kill'],
    weight: 6,
  },
  {
    id: 'blood_debt',
    name: 'Dette de Sang',
    description:
      "Chaque vie que tu prends t'emporte un souvenir, et tu as déjà trop oublié. Ta main refuse désormais le coup fatal.",
    severity: 2,
    forbids: ['kill'],
    weight: 9,
  },

  // ——————————————————————— INTERDIT : VOIR ———————————————————————
  {
    id: 'dead_eyes',
    name: 'Yeux Morts',
    description:
      "Tu es aveugle. Le monde te parvient par le son, l'odeur, l'air déplacé — jamais par la lumière. Tout choix qui repose sur tes yeux t'est fermé.",
    severity: 3,
    forbids: ['see'],
    weight: 5,
  },
  {
    id: 'white_blindness',
    name: 'Cécité Blanche',
    description:
      "Dès que tu observes trop longtemps, ta vue se noie dans un blanc laiteux. Les choix qui demandent d'examiner, de guetter ou de lire te sont fermés.",
    severity: 2,
    forbids: ['see'],
    weight: 8,
  },

  // ——————————————————————— INTERDIT : MENTIR ———————————————————————
  {
    id: 'cannot_lie',
    name: 'Ne peut pas mentir',
    description:
      "Ta langue refuse le mensonge et le retourne en vérité. Les choix de tromperie te sont fermés — même quand la vérité coûte cher.",
    severity: 2,
    forbids: ['lie'],
    weight: 11,
  },
  {
    id: 'glass_tongue',
    name: 'Langue de Verre',
    description:
      "Quand tu mens, ta bouche saigne. Tu as appris, à tes dépens, à ne plus essayer : les choix de dissimulation te sont fermés.",
    severity: 1,
    forbids: ['lie'],
    weight: 12,
  },

  // ——————————————————————— INTERDIT : FUIR ———————————————————————
  {
    id: 'cannot_flee',
    name: 'Ne peut pas fuir',
    description:
      "Une fois le danger engagé, ton corps refuse de tourner le dos. Les choix de fuite te sont fermés tant que la menace tient debout.",
    severity: 2,
    forbids: ['flee'],
    weight: 10,
  },
  {
    id: 'rooted',
    name: 'Racines',
    description:
      "Devant ce qui te terrifie, tes jambes se changent en pierre pendant de longues secondes. Reculer ne fait pas partie de tes options.",
    severity: 1,
    forbids: ['flee'],
    weight: 11,
  },

  // ———————————————— INTERDIT : PASSER SON CHEMIN ————————————————
  {
    id: 'devouring_curiosity',
    name: 'Curiosité dévorante',
    description:
      "Tu ne peux pas laisser un mystère clos : porte fermée, gravure illisible, question sans réponse. Les choix « passer son chemin » te sont fermés devant l'inconnu.",
    severity: 1,
    forbids: ['ignore'],
    weight: 13,
  },
  {
    id: 'collector',
    name: 'Le Collectionneur',
    description:
      "Ce que tu n'as pas examiné te hante des nuits durant. Tu dois fouiller, ouvrir, comprendre — impossible de laisser quoi que ce soit derrière toi.",
    severity: 2,
    forbids: ['ignore'],
    weight: 9,
  },

  // ——————————————————————— INTERDIT : SE REPOSER ———————————————————
  {
    id: 'sleepless',
    name: "L'Insomnie du Guetteur",
    description:
      "Fermer les yeux te livre à des choses qui t'attendent derrière tes paupières. Tu ne peux plus te reposer, jamais, nulle part.",
    severity: 2,
    forbids: ['rest'],
    weight: 8,
  },
  {
    id: 'the_watch',
    name: 'La Garde',
    description:
      "Tant que quelque chose de vivant dépend de toi, t'arrêter t'est physiquement impossible. Les choix de repos te sont fermés.",
    severity: 1,
    forbids: ['rest'],
    weight: 10,
  },

  // ——————————————————————— INTERDIT : REFUSER ———————————————————————
  {
    id: 'iron_word',
    name: 'Parole de Fer',
    description:
      "Une demande directe t'oblige, une promesse te lie. Tu ne peux pas décliner ce qu'on te demande en face, et tu tiens tout ce que tu jures.",
    severity: 2,
    forbids: ['refuse'],
    weight: 9,
  },
  {
    id: 'the_challenged',
    name: 'Le Défié',
    description:
      "Un défi lancé en ta présence te prend à la gorge jusqu'à ce que tu le relèves. Reculer devant une provocation ne t'est pas possible.",
    severity: 1,
    forbids: ['refuse'],
    weight: 10,
  },

  // ——————————————————————— INTERDIT : PRENDRE ———————————————————————
  {
    id: 'empty_hands',
    name: 'Mains Vides',
    description:
      "Ce qui ne t'est pas donné te brûle les doigts. Tu ne peux pas prendre, arracher ni ramasser ce qui appartenait à un autre.",
    severity: 1,
    forbids: ['take'],
    weight: 11,
  },
  {
    id: 'clean_hands',
    name: 'Mains Propres',
    description:
      "Dépouiller les morts te soulève le cœur au point de te plier en deux. Le butin pris sur un cadavre ou dans un tombeau t'est interdit.",
    severity: 2,
    forbids: ['take'],
    weight: 8,
  },

  // ——————————————————————— INTERDIT : TOUCHER ———————————————————————
  {
    id: 'glass_skin',
    name: 'Peau de Verre',
    description:
      "La matière des Cauchemars entaille ta peau au moindre contact. Toucher à mains nues ce qui vient de l'autre côté t'est interdit.",
    severity: 2,
    forbids: ['touch'],
    weight: 8,
  },
  {
    id: 'untouchable',
    name: "L'Intouchable",
    description:
      "Ton contact abîme ce qu'il rencontre — la chair, l'eau, la pierre ancienne. Tu as appris à ne plus rien toucher, et cette prudence te ferme bien des portes.",
    severity: 3,
    forbids: ['touch', 'take'],
    weight: 4,
  },
];

export const FLAW_BY_ID = new Map(FLAWS.map((f) => [f.id, f]));
