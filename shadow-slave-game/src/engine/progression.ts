import type { Character, CommonTitle, CreatureRank, Rank } from '@/types/game';
import { ASPECTS } from '@/content/aspects';

// Progression fidèle au canon (§5) : deux colonnes de rang distinctes,
// Fragments accordés seulement pour un rang de créature >= rang d'âme,
// palier de saturation à 1000 => montée de rang + ability révélée par le
// Spell. Jamais d'arbre de talents.

export const SOUL_CORE_CAPACITY = 1000;

export const RANK_ORDER: Rank[] = [
  'Dormant', 'Awakened', 'Ascended', 'Transcendent', 'Supreme', 'Sacred', 'Divine',
];

// Mapping strict nom courant <-> rang d'âme (jamais fusionnés dans l'UI).
export const TITLE_FOR_RANK: Record<Rank, CommonTitle> = {
  Dormant: 'Sleeper',
  Awakened: 'Awakened',
  Ascended: 'Master',
  Transcendent: 'Saint',
  Supreme: 'Sovereign',
  Sacred: 'Spirit',
  Divine: 'God',
};

// Les rangs de créature s'alignent sur la même échelle de puissance.
export const CREATURE_RANK_ORDER: CreatureRank[] = [
  'Dormant', 'Awakened', 'Fallen', 'Corrupted', 'Great', 'Cursed', 'Unholy',
];

/** Fragments gagnés pour une mise à mort : 0 si la créature est de rang
 *  inférieur au rang d'âme du personnage. */
export function fragmentsForKill(
  creatureRank: CreatureRank,
  soulRank: Rank,
  baseFragments: number,
): number {
  const creatureIdx = CREATURE_RANK_ORDER.indexOf(creatureRank);
  const soulIdx = RANK_ORDER.indexOf(soulRank);
  return creatureIdx >= soulIdx ? baseFragments : 0;
}

function rankUpOnce(character: Character): Character {
  const idx = RANK_ORDER.indexOf(character.soulRank);
  if (idx < 0 || idx >= RANK_ORDER.length - 1) return character;
  const newRank = RANK_ORDER[idx + 1];
  const aspectDef = ASPECTS.find((a) => a.id === character.aspect.id);
  const ability = aspectDef?.abilities[newRank];
  return {
    ...character,
    soulRank: newRank,
    commonTitle: TITLE_FOR_RANK[newRank],
    aspect: {
      ...character.aspect,
      unlockedAbilities:
        ability && !character.aspect.unlockedAbilities.includes(ability)
          ? [...character.aspect.unlockedAbilities, ability]
          : [...character.aspect.unlockedAbilities],
    },
  };
}

/** Consomme la saturation par paliers de 1000. Avant l'Éveil, le noyau
 *  n'existe pas encore : l'essence s'accumule mais ne franchit pas de palier
 *  (le premier palier EST l'Éveil, géré par engine/awakening.ts). */
export function checkRankUp(character: Character): Character {
  if (!character.flags.awakened) return character;
  let next = character;
  while (next.soulCoreSaturation >= SOUL_CORE_CAPACITY) {
    const before = next.soulRank;
    next = rankUpOnce({
      ...next,
      soulCoreSaturation: next.soulCoreSaturation - SOUL_CORE_CAPACITY,
    });
    if (next.soulRank === before) break; // rang maximal atteint
  }
  return next;
}

/** Palier scripté par une scène (effect.rankUp), indépendant de la saturation. */
export function forceRankUp(character: Character): Character {
  return rankUpOnce(character);
}
