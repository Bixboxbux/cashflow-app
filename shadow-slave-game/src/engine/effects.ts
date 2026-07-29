import type { Character, Effect, Stats } from '@/types/game';

export const SOUL_CORE_CAPACITY = 1000;

/** Applique un Effect et retourne un NOUVEAU Character (immutabilité pour Zustand).
 *  La logique de palier à 1000 (rankUp, ability) arrive en Phase 4. */
export function applyEffect(
  effect: Effect | undefined,
  character: Character,
): Character {
  if (!effect) return character;

  const next: Character = {
    ...character,
    stats: { ...character.stats },
    flags: { ...character.flags },
    memories: [...character.memories],
    aspect: {
      ...character.aspect,
      unlockedAbilities: [...character.aspect.unlockedAbilities],
    },
  };

  if (effect.stat) {
    for (const [key, delta] of Object.entries(effect.stat) as [keyof Stats, number][]) {
      next.stats[key] = Math.max(0, next.stats[key] + delta);
    }
  }
  if (effect.setFlag) {
    Object.assign(next.flags, effect.setFlag);
  }
  if (effect.addFragments) {
    next.fragments += effect.addFragments;
    next.soulCoreSaturation = Math.min(
      SOUL_CORE_CAPACITY,
      next.soulCoreSaturation + effect.addFragments,
    );
  }
  if (effect.addMemory && !next.memories.some((m) => m.id === effect.addMemory!.id)) {
    next.memories.push(effect.addMemory);
  }
  if (
    effect.unlockAbility &&
    !next.aspect.unlockedAbilities.includes(effect.unlockAbility)
  ) {
    next.aspect.unlockedAbilities.push(effect.unlockAbility);
  }
  return next;
}
