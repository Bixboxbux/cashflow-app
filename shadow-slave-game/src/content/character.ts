import type { Character } from '@/types/game';

// Personnage provisoire de Phase 1-2.
// En Phase 3, il sera remplacé par l'écran de création (nom, origine)
// et le tirage Aspect + Flaw à l'Éveil. L'Aspect "shadow" et la Flaw
// "cannot_kill" sont fixés ici uniquement pour démontrer le gating.
export function createDefaultCharacter(): Character {
  return {
    name: 'Sans-Nom',
    origin: 'Une ville grise, avant le Cauchemar',
    commonTitle: 'Sleeper',
    soulRank: 'Dormant',
    aspect: {
      id: 'shadow',
      name: 'Ombre',
      descriptor: 'Un fil noir, quelque part sous les côtes. Il ne répond pas encore.',
      rankPotential: 'Awakened',
      unlockedAbilities: [],
    },
    flaw: {
      id: 'cannot_kill',
      name: 'Ne peut pas tuer',
      description:
        'Quelque chose en toi se refuse à donner la mort. Les choix de mise à mort te sont fermés.',
      severity: 3,
    },
    stats: { vigor: 2, finesse: 3, wits: 3, resolve: 2 },
    fragments: 0,
    soulCoreSaturation: 0,
    memories: [],
    flags: {},
  };
}
