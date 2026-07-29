// Modèle de données du jeu — voir §3 du cahier des charges.
// Deux colonnes de rang DISTINCTES (nom courant vs rang d'âme), jamais fusionnées.

export type Rank =
  | 'Dormant' | 'Awakened' | 'Ascended' | 'Transcendent'
  | 'Supreme' | 'Sacred' | 'Divine'; // rang d'âme / qualité du noyau

export type CommonTitle =
  | 'Sleeper' | 'Awakened' | 'Master' | 'Saint'
  | 'Sovereign' | 'Spirit' | 'God'; // nom courant, colonne DISTINCTE

export type CreatureRank =
  | 'Dormant' | 'Awakened' | 'Fallen' | 'Corrupted'
  | 'Great' | 'Cursed' | 'Unholy';

export type ClassName = // réservé aux porteurs d'Aspect Divin
  | 'Beast' | 'Monster' | 'Demon' | 'Devil'
  | 'Tyrant' | 'Terror' | 'Titan';

export interface Stats {
  vigor: number;    // corps / endurance
  finesse: number;  // agilité / précision
  wits: number;     // ruse / perception
  resolve: number;  // volonté / sang-froid
}

/** Familles d'Aspects : permettent de gater des choix sans écrire une
 *  variante par Aspect (ex. « un Aspect de furtivité ouvre ce passage »). */
export type AspectCategory =
  | 'furtivite' | 'perception' | 'force' | 'sang' | 'esprit' | 'matiere' | 'destin';

export interface Aspect {
  id: string;
  name: string;          // ex. "Ombre", "Reflet", "Cendre"
  descriptor: string;    // révélé lentement, jamais tout d'un coup
  category: AspectCategory;
  rankPotential: Rank;   // potentiel (Flaw sévère => Aspect extraordinaire)
  unlockedAbilities: string[]; // révélées AUX PALIERS, pas d'arbre
}

/** Interdits mécaniques posés par une Flaw. Une scène gate ses choix
 *  dessus (kind: 'flawForbids'), donc TOUTE Flaw qui interdit de tuer
 *  ferme automatiquement TOUS les choix de mise à mort du jeu. */
export type FlawProhibition =
  | 'kill'   // donner la mort
  | 'lie'    // tromper, dissimuler
  | 'flee'   // rompre le combat, reculer
  | 'ignore' // passer son chemin devant un mystère
  | 'rest'   // dormir, s'arrêter, souffler
  | 'refuse' // décliner un défi ou une demande directe
  | 'take'   // prendre ce qui n'est pas donné
  | 'see'    // se fier à ses yeux
  | 'touch'; // toucher à mains nues la matière du Cauchemar

export interface Flaw {
  id: string;
  name: string;          // ex. "Ne peut pas tuer"
  description: string;
  severity: 1 | 2 | 3;   // sévérité forte => Aspect plus fort
  forbids: FlawProhibition[];
}

export interface Memory {
  id: string;
  name: string;
  type: 'Weapon' | 'Armor' | 'Utility' | 'Garment' | 'Charm' | 'Lineage';
  tier: number; // I..VII
  effects?: Partial<Stats>;
}

export interface Character {
  name: string;
  origin: string;
  commonTitle: CommonTitle;
  soulRank: Rank;
  className?: ClassName;    // seulement si Aspect Divin
  aspect: Aspect;
  flaw: Flaw;
  stats: Stats;
  fragments: number;        // total gagné (statistique)
  soulCoreSaturation: number; // 0..1000
  aspectMastery: number;    // 0..100, jauge SÉPARÉE de la saturation (§5)
  memories: Memory[];
  flags: Record<string, boolean | number | string>;
}

export type Comparator = '>=' | '>' | '<=' | '<' | '==' | '!=';

export interface Condition {
  kind:
    | 'stat' | 'flag' | 'aspect' | 'flaw' | 'rank' | 'fragments' | 'hasMemory'
    /** value = FlawProhibition ; '==' => la Flaw l'interdit, '!=' => elle ne l'interdit pas */
    | 'flawForbids'
    /** value = AspectCategory */
    | 'aspectCategory'
    | 'mastery';
  key?: string;
  op?: Comparator;
  value?: number | string | boolean;
}

export interface Effect {
  stat?: Partial<Stats>;
  setFlag?: Record<string, boolean | number | string>;
  addFragments?: number; // don brut (rare) — préférer killCreature
  /** Mise à mort d'une Nightmare Creature : les Fragments ne sont accordés
   *  que si son rang est ÉGAL OU SUPÉRIEUR au rang d'âme du personnage. */
  killCreature?: { rank: CreatureRank; fragments: number };
  aspectMastery?: number; // progression de la jauge de maîtrise (0..100)
  addMemory?: Memory;
  unlockAbility?: string;
  rankUp?: boolean;
  awaken?: boolean; // déclenche l'Éveil : tirage Aspect + Flaw (fin du 1er Cauchemar)
}

export interface Outcome {
  text: string;
  effects?: Effect;
  goto?: string; // id de la scène suivante
}

export interface Choice {
  id: string;
  label: string;                  // texte du bouton, court, psychologiquement distinct
  /** Choix « expression d'Aspect » : libellé et issue tirés de la table des
   *  Aspects (content/aspects.ts), un texte propre à chaque Aspect. Permet à
   *  24 Aspects d'avoir leur moment sans 24 entrées dans chaque scène. */
  aspectExpression?: 'awakening' | 'night';
  showConditions?: Condition[];   // si non rempli, le choix n'apparaît pas
  enableConditions?: Condition[]; // visible mais grisé si non rempli
  test?: {
    stat: keyof Stats;
    difficulty: number;   // succès si roll(1..20) + stat >= difficulty
    partialMargin?: number; // réussite partielle si total >= difficulty - marge
  };
  success?: Outcome;
  partial?: Outcome;
  failure?: Outcome;
  outcome?: Outcome; // si pas de test : issue directe
}

export interface Scene {
  id: string;
  nightmare: string; // chapitre / Cauchemar
  title?: string;
  body: string;      // 120-250 mots, prose "roman"
  choices: Choice[]; // 3 à 5 (0 = fin de démo / de chapitre)
}
