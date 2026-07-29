import type { Character, Choice, Outcome, Stats } from '@/types/game';

export type ResolutionKind = 'success' | 'partial' | 'failure' | 'direct';

export interface Resolution {
  kind: ResolutionKind;
  outcome: Outcome;
  // Détails du jet, absents pour une issue directe :
  roll?: number;
  statUsed?: keyof Stats;
  statValue?: number;
  total?: number;
  difficulty?: number;
}

/** Jet d20 pondéré : total = roll(1..20) + stat.
 *  total >= difficulty → succès ; total >= difficulty - partialMargin → partiel ; sinon échec. */
export function resolveChoice(
  choice: Choice,
  character: Character,
  rng: () => number = Math.random,
): Resolution {
  if (!choice.test) {
    const outcome = choice.outcome ?? choice.success;
    if (!outcome) throw new Error(`Choix "${choice.id}" sans issue définie`);
    return { kind: 'direct', outcome };
  }

  const { stat, difficulty, partialMargin = 0 } = choice.test;
  const roll = Math.floor(rng() * 20) + 1;
  const statValue = character.stats[stat];
  const total = roll + statValue;
  const base = { roll, statUsed: stat, statValue, total, difficulty };

  if (total >= difficulty && choice.success) {
    return { kind: 'success', outcome: choice.success, ...base };
  }
  if (total >= difficulty - partialMargin && choice.partial) {
    return { kind: 'partial', outcome: choice.partial, ...base };
  }
  if (choice.failure) {
    return { kind: 'failure', outcome: choice.failure, ...base };
  }
  // Filet de sécurité : un test mal défini retombe sur la première issue disponible.
  const fallback = choice.success ?? choice.partial ?? choice.outcome;
  if (!fallback) throw new Error(`Choix "${choice.id}" sans issue d'échec`);
  return { kind: 'failure', outcome: fallback, ...base };
}
