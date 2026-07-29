import type { Character, Choice } from '@/types/game';
import { ASPECT_BY_ID } from '@/content/aspects';

/** Résout un choix « expression d'Aspect » : son libellé et son issue
 *  viennent de la table des Aspects, si bien qu'une seule entrée dans une
 *  scène donne un moment propre à chacun des Aspects du jeu. */
export function materializeChoice(choice: Choice, character: Character): Choice | null {
  if (!choice.aspectExpression) return choice;

  const def = ASPECT_BY_ID.get(character.aspect.id);
  const expression =
    choice.aspectExpression === 'awakening' ? def?.awakeningAnswer : def?.nightUse;
  // Pas d'Aspect (avant l'Éveil) ou Aspect sans expression : choix retiré.
  if (!expression) return null;

  const base = choice.outcome ?? { text: '' };
  return {
    ...choice,
    id: `${choice.id}_${character.aspect.id}`,
    label: expression.label,
    outcome: { ...base, text: expression.text },
  };
}
