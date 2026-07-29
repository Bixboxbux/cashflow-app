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

export interface Aspect {
  id: string;
  name: string;          // ex. "Ombre", "Reflet", "Cendre"
  descriptor: string;    // révélé lentement, jamais tout d'un coup
  rankPotential: Rank;   // potentiel (Flaw sévère => Aspect extraordinaire)
  unlockedAbilities: string[]; // révélées AUX PALIERS, pas d'arbre
}

export interface Flaw {
  id: string;
  name: string;          // ex. "Ne peut pas tuer"
  description: string;
  severity: 1 | 2 | 3;   // sévérité forte => Aspect plus fort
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
  kind: 'stat' | 'flag' | 'aspect' | 'flaw' | 'rank' | 'fragments' | 'hasMemory';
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
