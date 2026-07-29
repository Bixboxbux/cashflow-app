import type { Aspect, Character, ClassName, Flaw, Rank } from '@/types/game';
import { ASPECTS, type AspectDef } from '@/content/aspects';
import { FLAWS, type FlawDef } from '@/content/flaws';

// L'Éveil (fin du Premier Cauchemar) : le Spell attribue un Aspect et une
// Flaw. Règle canon : une Flaw plus sévère => un Aspect au potentiel plus
// élevé. L'Aspect Divin (et donc une Classe) est très rare.

const DIVINE_CHANCE = 0.02;

const SEVERITY_TO_POTENTIAL: Record<1 | 2 | 3, Rank> = {
  1: 'Awakened',
  2: 'Ascended',
  3: 'Transcendent',
};

const CLASSES: ClassName[] = ['Beast', 'Monster', 'Demon', 'Devil', 'Tyrant', 'Terror', 'Titan'];

function weightedPick<T extends { weight: number }>(items: T[], rng: () => number): T {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  let roll = rng() * total;
  for (const item of items) {
    roll -= item.weight;
    if (roll <= 0) return item;
  }
  return items[items.length - 1];
}

export interface AwakeningResult {
  aspect: Aspect;
  flaw: Flaw;
  className?: ClassName;
}

export function drawAwakening(rng: () => number = Math.random): AwakeningResult {
  const flawDef: FlawDef = weightedPick(FLAWS, rng);
  const aspectDef: AspectDef = weightedPick(ASPECTS, rng);

  const divine = rng() < DIVINE_CHANCE;
  const rankPotential: Rank = divine
    ? 'Divine'
    : SEVERITY_TO_POTENTIAL[flawDef.severity];

  const aspect: Aspect = {
    id: aspectDef.id,
    name: aspectDef.name,
    descriptor: aspectDef.descriptor,
    category: aspectDef.category,
    rankPotential,
    unlockedAbilities: [],
  };
  const flaw: Flaw = {
    id: flawDef.id,
    name: flawDef.name,
    description: flawDef.description,
    severity: flawDef.severity,
    forbids: [...flawDef.forbids],
  };
  // Classe uniquement pour un Aspect Divin ; on commence à 1 noyau (Beast).
  return { aspect, flaw, className: divine ? CLASSES[0] : undefined };
}

/** Applique l'Éveil : Sleeper/Dormant -> Awakened/Awakened, Aspect + Flaw,
 *  et déblocage automatique de l'ability du palier (pas d'arbre de talents). */
export function applyAwakening(
  character: Character,
  rng: () => number = Math.random,
): { character: Character; result: AwakeningResult } {
  const result = drawAwakening(rng);
  const aspectDef = ASPECTS.find((a) => a.id === result.aspect.id);
  const awakenedAbility = aspectDef?.abilities['Awakened'];

  const next: Character = {
    ...character,
    commonTitle: 'Awakened',
    soulRank: 'Awakened',
    className: result.className,
    aspect: {
      ...result.aspect,
      unlockedAbilities: awakenedAbility ? [awakenedAbility] : [],
    },
    flaw: result.flaw,
    flags: { ...character.flags, awakened: true },
  };
  return { character: next, result };
}
