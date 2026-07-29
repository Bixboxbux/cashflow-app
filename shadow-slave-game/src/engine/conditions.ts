import type { Character, Comparator, Condition, Stats } from '@/types/game';

function compare(a: unknown, op: Comparator, b: unknown): boolean {
  switch (op) {
    case '==': return a === b;
    case '!=': return a !== b;
    case '>=': return Number(a) >= Number(b);
    case '>':  return Number(a) > Number(b);
    case '<=': return Number(a) <= Number(b);
    case '<':  return Number(a) < Number(b);
  }
}

export function evaluate(condition: Condition, character: Character): boolean {
  const op = condition.op ?? '==';
  switch (condition.kind) {
    case 'stat':
      return compare(character.stats[condition.key as keyof Stats] ?? 0, op, condition.value);
    case 'flag': {
      const v = character.flags[condition.key ?? ''];
      if (condition.value === undefined) return Boolean(v);
      // flag absent : on compare contre false (permet op '!=' sur un flag jamais posé)
      return compare(v ?? false, op, condition.value);
    }
    case 'aspect':
      return compare(
        character.aspect[(condition.key ?? 'id') as 'id' | 'name'],
        op,
        condition.value,
      );
    case 'aspectCategory':
      return compare(character.aspect.category, op, condition.value);
    case 'flaw':
      return compare(
        character.flaw[(condition.key ?? 'id') as 'id' | 'name'],
        op,
        condition.value,
      );
    case 'flawForbids': {
      const forbidden = (character.flaw.forbids ?? []).includes(
        condition.value as never,
      );
      return op === '!=' ? !forbidden : forbidden;
    }
    case 'mastery':
      return compare(character.aspectMastery, op, condition.value);
    case 'rank':
      return compare(character.soulRank, op, condition.value);
    case 'fragments':
      return compare(character.soulCoreSaturation, op, condition.value);
    case 'hasMemory': {
      const has = character.memories.some((m) => m.id === condition.value);
      return op === '!=' ? !has : has;
    }
  }
}

export function evaluateAll(
  conditions: Condition[] | undefined,
  character: Character,
): boolean {
  if (!conditions || conditions.length === 0) return true;
  return conditions.every((c) => evaluate(c, character));
}
