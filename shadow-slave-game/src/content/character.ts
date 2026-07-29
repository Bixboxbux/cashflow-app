import type { Character, Stats } from '@/types/game';

// Origines proposées à la création. Chaque origine colore les stats de
// départ et pose un flag utilisable par les scènes (kind: 'flag', key: 'origin').
export interface OriginDef {
  id: string;
  name: string;
  blurb: string;
  bonus: Partial<Stats>;
}

export const ORIGINS: OriginDef[] = [
  {
    id: 'streets',
    name: 'Orphelin des rues',
    blurb: 'Tu as grandi vite, appris à te faufiler et à lire les gens avant qu’ils ne parlent.',
    bonus: { finesse: 1, wits: 1 },
  },
  {
    id: 'docks',
    name: 'Ouvrier des docks',
    blurb: 'Des années de charges et de marées. Ton corps est ton premier outil.',
    bonus: { vigor: 2 },
  },
  {
    id: 'medstudent',
    name: 'Étudiant en médecine',
    blurb: 'Tu sais ce que cache la peau, et tu as veillé assez de nuits pour ne plus trembler.',
    bonus: { wits: 1, resolve: 1 },
  },
  {
    id: 'soldier',
    name: 'Soldat démobilisé',
    blurb: 'On t’a appris à tenir une ligne. Personne ne t’a appris à revenir.',
    bonus: { vigor: 1, resolve: 1 },
  },
];

const BASE_STATS: Stats = { vigor: 2, finesse: 2, wits: 2, resolve: 2 };

/** Crée un personnage NON ÉVEILLÉ : l'Aspect et la Flaw seront tirés à la
 *  fin du Premier Cauchemar (voir engine/awakening.ts). */
export function createCharacter(name: string, originId: string): Character {
  const origin = ORIGINS.find((o) => o.id === originId) ?? ORIGINS[0];
  const stats: Stats = { ...BASE_STATS };
  for (const [key, bonus] of Object.entries(origin.bonus) as [keyof Stats, number][]) {
    stats[key] += bonus;
  }
  return {
    name: name.trim() || 'Sans-Nom',
    origin: origin.name,
    commonTitle: 'Sleeper',
    soulRank: 'Dormant',
    aspect: {
      id: 'unawakened',
      name: '—',
      descriptor: 'Quelque chose dort en toi. Ce n’est pas encore l’heure.',
      category: 'esprit',
      rankPotential: 'Dormant',
      unlockedAbilities: [],
    },
    flaw: {
      id: 'none',
      name: '—',
      description: 'Ton prix reste à payer.',
      severity: 1,
      forbids: [],
    },
    stats,
    fragments: 0,
    soulCoreSaturation: 0,
    aspectMastery: 0,
    memories: [],
    flags: { origin: origin.id },
  };
}

export function createDefaultCharacter(): Character {
  return createCharacter('Sans-Nom', 'streets');
}
