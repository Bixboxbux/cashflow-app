/**
 * Types partagés du moteur.
 *
 * Ce fichier — comme tout `/engine` — n'importe rien de React, Next ou Zustand.
 */

export type Portee = "Mêlée" | "Distance";

export type Camp = "joueur" | "ennemi";

export type PassiveId =
  | "porte-deuil"
  | "ecorche"
  | "souche"
  | "cendreux"
  | "faux-basse"
  | "aiguilleur"
  | "veuve-suie"
  | "bref"
  | "recitante"
  | "compteur-os"
  | "sourde"
  | "marcheur-gris";

/** Donnée pure d'une âme : ne change jamais en cours de partie. */
export interface AmeDef {
  id: PassiveId;
  nom: string;
  /** Nom réduit, pour les cases de la grille 3×3 en portrait. */
  court: string;
  pv: number;
  atk: number;
  vit: number;
  portee: Portee;
  /** L'identifiant de passive est le même que celui de l'âme : une âme = une passive. */
  passive: PassiveId;
  texte: string;
}

export type BenedictionId =
  | "vigueur"
  | "trait-juste"
  | "fer-aiguise"
  | "hate"
  | "second-souffle"
  | "repit"
  | "peau-de-suie"
  | "place-supplementaire";

export interface BenedictionDef {
  id: BenedictionId;
  nom: string;
  texte: string;
}

/** Une âme dans l'équipe du joueur : sa vie persiste d'un palier à l'autre. */
export interface AmeEnJeu {
  /** Identifiant unique dans la run (permet deux exemplaires de la même âme). */
  uid: string;
  defId: PassiveId;
  /** PV actuels. Les stats max sont recalculées depuis les bénédictions. */
  pv: number;
  /** Position choisie au dernier placement, réutilisée par défaut. */
  ligne: number;
  colonne: number;
}

/** Stats effectives d'une âme, bénédictions comprises. */
export interface Stats {
  pvMax: number;
  atk: number;
  vit: number;
}

// ---------------------------------------------------------------------------
// Combat
// ---------------------------------------------------------------------------

/** Un combattant tel qu'il existe pendant la simulation d'un combat. */
export interface Combattant {
  uid: string;
  defId: PassiveId;
  nom: string;
  camp: Camp;
  pvMax: number;
  pv: number;
  atk: number;
  vit: number;
  portee: Portee;
  passive: PassiveId;
  ligne: number;
  colonne: number;
  vivant: boolean;
  /** Dégâts de Brûlure à appliquer au début du tour suivant. Non cumulable. */
  brulure: number;
  /** Réserve d'absorption restante (bénédiction « Peau de suie »). */
  absorption: number;
}

export type EvenementCombat =
  | { type: "debut_combat"; texte: string }
  | { type: "debut_tour"; tour: number; texte: string }
  | {
      type: "attaque";
      source: string;
      cible: string;
      degats: number;
      texte: string;
    }
  | { type: "soin"; source: string; cible: string; montant: number; texte: string }
  | { type: "mort"; cible: string; texte: string }
  | { type: "passive"; source: string; passive: PassiveId | BenedictionId; texte: string }
  | { type: "fin_tour"; tour: number; texte: string }
  | { type: "fin_combat"; victoire: boolean; tours: number; texte: string };

export interface JournalCombat {
  evenements: EvenementCombat[];
  victoire: boolean;
  tours: number;
  /** PV restants par uid côté joueur, à reporter sur la run. */
  pvJoueur: Record<string, number>;
}

/** Entrée de `simulerCombat` : tout ce dont le combat a besoin, rien de plus. */
export interface EtatCombat {
  allies: Combattant[];
  ennemis: Combattant[];
  benedictions: BenedictionId[];
}

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------

export type TypePalier = "combat" | "elite" | "boss" | "choix" | "recrutement";

export interface EnnemiDef {
  uid: string;
  defId: PassiveId;
  nom: string;
  pvMax: number;
  atk: number;
  vit: number;
  ligne: number;
  colonne: number;
}

export interface PalierDef {
  numero: number;
  type: TypePalier;
  titre: string;
  /** Combats uniquement. */
  ennemis: EnnemiDef[];
  /**
   * Paliers « choix » : ordre de tirage des bénédictions de l'autel.
   * On prend les 2 premières non encore possédées — ainsi l'offre reste
   * déterministe tout en dépendant des choix passés du joueur.
   */
  poolBenedictions: BenedictionId[];
  /** Paliers « choix » et « recrutement » : ordre de tirage des âmes proposées. */
  poolAmes: PassiveId[];
}

export interface StructureRun {
  seed: string;
  graine: number;
  /** Les 6 âmes du draft de départ. */
  draft: PassiveId[];
  paliers: PalierDef[];
}

export type PhaseRun = "draft" | "placement" | "resolution" | "noeud" | "fin";

/** Ce qu'un palier « choix » attend du joueur, une fois l'autel/marchand choisi. */
export type SousPhaseNoeud =
  | { genre: "choix_noeud" }
  | { genre: "autel"; offres: BenedictionId[] }
  | { genre: "marchand" }
  | { genre: "marchand_echange"; offres: PassiveId[] }
  | { genre: "recrutement"; offres: PassiveId[] };

export interface EtatRun {
  seed: string;
  structure: StructureRun;
  phase: PhaseRun;
  /** 0 pendant le draft, puis 1..12. */
  palier: number;
  sousPhase: SousPhaseNoeud | null;
  equipe: AmeEnJeu[];
  benedictions: BenedictionId[];
  cendres: number;
  journal: JournalCombat | null;
  /** Palier le plus loin atteint, pour l'écran de fin. */
  palierAtteint: number;
  termine: boolean;
  victoire: boolean;
}

export type Action =
  | { type: "draft"; choix: PassiveId[] }
  | { type: "placer"; positions: Record<string, [number, number]> }
  | { type: "continuer" }
  | { type: "noeud"; choix: "autel" | "marchand" }
  | { type: "benediction"; id: BenedictionId }
  | { type: "marchand"; option: "soin" | "echange" }
  | { type: "echange"; renvoyee: string; recrutee: PassiveId }
  | { type: "recruter"; choix: PassiveId | null };
