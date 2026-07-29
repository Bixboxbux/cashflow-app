import type { Character, Effect, Stats } from '@/types/game';
import {
  SOUL_CORE_CAPACITY,
  checkRankUp,
  forceRankUp,
  fragmentsForKill,
} from './progression';

export { SOUL_CORE_CAPACITY };

/** Applique un Effect et retourne un NOUVEAU Character (immutabilité pour
 *  Zustand). Gère les Fragments selon le rang, les paliers de saturation
 *  (montée de rang + ability révélée) et la jauge de maîtrise de l'Aspect. */
export function applyEffect(
  effect: Effect | undefined,
  character: Character,
): Character {
  if (!effect) return character;

  let next: Character = {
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

  let fragmentsGained = effect.addFragments ?? 0;
  if (effect.killCreature) {
    fragmentsGained += fragmentsForKill(
      effect.killCreature.rank,
      next.soulRank,
      effect.killCreature.fragments,
    );
  }
  if (fragmentsGained > 0) {
    next.fragments += fragmentsGained;
    next.soulCoreSaturation = Math.min(
      SOUL_CORE_CAPACITY,
      next.soulCoreSaturation + fragmentsGained,
    );
  }

  if (effect.aspectMastery) {
    next.aspectMastery = Math.min(100, Math.max(0, next.aspectMastery + effect.aspectMastery));
  }
  if (effect.addMemory && !next.memories.some((m) => m.id === effect.addMemory!.id)) {
    next.memories.push(effect.addMemory);
    if (effect.addMemory.effects) {
      for (const [key, delta] of Object.entries(effect.addMemory.effects) as [keyof Stats, number][]) {
        next.stats[key] = Math.max(0, next.stats[key] + delta);
      }
    }
  }
  if (
    effect.unlockAbility &&
    !next.aspect.unlockedAbilities.includes(effect.unlockAbility)
  ) {
    next.aspect.unlockedAbilities.push(effect.unlockAbility);
  }

  if (effect.rankUp) next = forceRankUp(next);
  // Palier de saturation : à 1000, le Spell révèle l'ability du rang suivant.
  next = checkRankUp(next);

  return next;
}

/** Fragments qui seraient réellement gagnés par cet effet (pour le feedback UI). */
export function computeFragmentsGained(
  effect: Effect | undefined,
  character: Character,
): number {
  if (!effect) return 0;
  let gained = effect.addFragments ?? 0;
  if (effect.killCreature) {
    gained += fragmentsForKill(
      effect.killCreature.rank,
      character.soulRank,
      effect.killCreature.fragments,
    );
  }
  return gained;
}
