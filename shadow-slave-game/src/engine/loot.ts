import type { Character, Memory } from '@/types/game';
import { applyEffect } from './effects';

// Butin de fin de Cauchemar (§5) : les Memories récompensent ce que le
// joueur a réellement accompli (flags posés en jouant), pas un tirage.
interface LootRule {
  flag: string;
  memory: Memory;
}

const NIGHTMARE_1_LOOT: LootRule[] = [
  {
    flag: 'has_tower_relic',
    memory: {
      id: 'mirror_shard_ring',
      name: 'Anneau au Fragment de Miroir',
      type: 'Charm',
      tier: 1,
      effects: { wits: 1 },
    },
  },
  {
    flag: 'has_scavenger_gland',
    memory: {
      id: 'scavenger_gland',
      name: 'Glande Luminescente de Scavenger',
      type: 'Utility',
      tier: 1,
    },
  },
  {
    flag: 'has_sealed_vial',
    memory: {
      id: 'sealed_vial',
      name: 'Fiole Scellée à la Cire',
      type: 'Utility',
      tier: 1,
    },
  },
  {
    flag: 'has_walker_plate',
    memory: {
      id: 'walker_plate',
      name: 'Éclat de Plaque du Marcheur',
      type: 'Armor',
      tier: 2,
      effects: { vigor: 1 },
    },
  },
  {
    flag: 'marked_by_reflection',
    memory: {
      id: 'silver_trace',
      name: "Trace d'Argent",
      type: 'Lineage',
      tier: 2,
      effects: { resolve: 1 },
    },
  },
];

/** Convertit les trouvailles du Cauchemar en Memories au moment de l'Éveil. */
export function grantNightmareLoot(character: Character): {
  character: Character;
  granted: Memory[];
} {
  let next = character;
  const granted: Memory[] = [];
  for (const rule of NIGHTMARE_1_LOOT) {
    if (next.flags[rule.flag] && !next.memories.some((m) => m.id === rule.memory.id)) {
      next = applyEffect({ addMemory: rule.memory }, next);
      granted.push(rule.memory);
    }
  }
  return { character: next, granted };
}
