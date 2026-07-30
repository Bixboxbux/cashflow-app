import { ame } from "./souls";
import type {
  AmeEnJeu,
  BenedictionId,
  Combattant,
  EnnemiDef,
  PassiveId,
  Stats,
} from "./types";

/**
 * Stats d'une âme, bénédictions comprises.
 *
 * Les bénédictions ne sont jamais « appliquées » en dur sur l'âme : elles sont
 * recalculées à chaque fois depuis la liste possédée. Une âme recrutée après
 * coup profite donc des bénédictions déjà prises, et il est impossible de
 * cumuler deux fois le même bonus par erreur.
 */
export function statsEffectives(
  defId: PassiveId,
  benedictions: readonly BenedictionId[],
): Stats {
  const base = ame(defId);
  let pvMax = base.pv;
  let atk = base.atk;
  let vit = base.vit;

  if (benedictions.includes("vigueur")) pvMax += 15;
  if (benedictions.includes("trait-juste") && base.portee === "Distance") atk += 3;
  if (benedictions.includes("fer-aiguise") && base.portee === "Mêlée") atk += 4;
  if (benedictions.includes("hate")) vit += 2;

  return { pvMax, atk, vit };
}

/**
 * Ordre de préférence des cases selon la portée. Colonne 0 = avant.
 * Sert aussi bien au placement des ennemis qu'à la proposition faite au joueur.
 */
export const CASES_MELEE: ReadonlyArray<[number, number]> = [
  [1, 0], [0, 0], [2, 0], [1, 1], [0, 1], [2, 1], [1, 2], [0, 2], [2, 2],
];
export const CASES_DISTANCE: ReadonlyArray<[number, number]> = [
  [1, 2], [0, 2], [2, 2], [1, 1], [0, 1], [2, 1], [1, 0], [0, 0], [2, 0],
];

/**
 * Crée une âme neuve, à pleine vie et sans position : c'est le placement qui
 * l'attribuera, en garantissant qu'aucune case n'est occupée deux fois.
 */
export function nouvelleAme(
  uid: string,
  defId: PassiveId,
  benedictions: readonly BenedictionId[],
): AmeEnJeu {
  const { pvMax } = statsEffectives(defId, benedictions);
  return { uid, defId, pv: pvMax, ligne: -1, colonne: -1 };
}

/**
 * Placement proposé avant un combat : chacun garde la case qu'il occupait au
 * palier précédent, les nouvelles venues comblent les trous selon leur portée.
 */
export function placementParDefaut(
  equipe: readonly AmeEnJeu[],
): Record<string, [number, number]> {
  const positions: Record<string, [number, number]> = {};
  const occupees = new Set<string>();

  for (const membre of equipe) {
    const valide =
      membre.ligne >= 0 && membre.ligne <= 2 && membre.colonne >= 0 && membre.colonne <= 2;
    const cle = `${membre.ligne},${membre.colonne}`;
    if (!valide || occupees.has(cle)) continue;
    occupees.add(cle);
    positions[membre.uid] = [membre.ligne, membre.colonne];
  }

  for (const membre of equipe) {
    if (positions[membre.uid]) continue;
    const preferences =
      ame(membre.defId).portee === "Mêlée" ? CASES_MELEE : CASES_DISTANCE;
    const libre = preferences.find(([l, c]) => !occupees.has(`${l},${c}`)) ?? [0, 0];
    occupees.add(`${libre[0]},${libre[1]}`);
    positions[membre.uid] = [libre[0], libre[1]];
  }

  return positions;
}

export function construireAllies(
  equipe: readonly AmeEnJeu[],
  benedictions: readonly BenedictionId[],
): Combattant[] {
  return equipe.map((membre) => {
    const base = ame(membre.defId);
    const { pvMax, atk, vit } = statsEffectives(membre.defId, benedictions);
    return {
      uid: membre.uid,
      defId: membre.defId,
      nom: base.nom,
      camp: "joueur" as const,
      pvMax,
      pv: Math.min(membre.pv, pvMax),
      atk,
      vit,
      portee: base.portee,
      passive: base.passive,
      ligne: membre.ligne,
      colonne: membre.colonne,
      vivant: membre.pv > 0,
      brulure: 0,
      absorption: 0,
    };
  });
}

export function construireEnnemis(ennemis: readonly EnnemiDef[]): Combattant[] {
  return ennemis.map((e) => {
    const base = ame(e.defId);
    return {
      uid: e.uid,
      defId: e.defId,
      nom: e.nom,
      camp: "ennemi" as const,
      pvMax: e.pvMax,
      pv: e.pvMax,
      atk: e.atk,
      vit: e.vit,
      portee: base.portee,
      passive: base.passive,
      ligne: e.ligne,
      colonne: e.colonne,
      vivant: true,
      brulure: 0,
      absorption: 0,
    };
  });
}
