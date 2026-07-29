import type { Flaw } from '@/types/game';

// Table de Flaws tirées à l'Éveil. Une Flaw n'est JAMAIS un -1 cosmétique :
// elle verrouille des choix (enableConditions), en force d'autres, et change
// des issues. Une sévérité forte donne un Aspect au potentiel plus élevé.
export interface FlawDef extends Flaw {
  weight: number;
}

export const FLAWS: FlawDef[] = [
  {
    id: 'devouring_curiosity',
    name: 'Curiosité dévorante',
    description:
      'Tu ne peux pas laisser un mystère clos : porte fermée, gravure illisible, question sans réponse. Les choix « passer son chemin » te sont fermés devant l’inconnu.',
    severity: 1,
    weight: 40,
  },
  {
    id: 'cannot_lie',
    name: 'Ne peut pas mentir',
    description:
      'Ta langue refuse le mensonge. Les choix de tromperie te sont fermés — même quand la vérité coûte cher.',
    severity: 2,
    weight: 25,
  },
  {
    id: 'cannot_flee',
    name: 'Ne peut pas fuir',
    description:
      'Une fois le combat engagé, ton corps refuse de tourner le dos. Les choix de fuite te sont fermés tant que l’ennemi tient debout.',
    severity: 2,
    weight: 25,
  },
  {
    id: 'cannot_kill',
    name: 'Ne peut pas tuer',
    description:
      'Quelque chose en toi se refuse à donner la mort. Les choix de mise à mort te sont fermés — il te faudra survivre autrement.',
    severity: 3,
    weight: 10,
  },
];
