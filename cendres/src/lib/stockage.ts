import type { Action } from "@/engine";

/**
 * Accès à `localStorage`, regroupé ici pour rester tolérant : navigation
 * privée, quota plein ou rendu serveur ne doivent jamais casser le jeu.
 */

const CLE_CENDRES = "cendres:total";
const CLE_RECORD = "cendres:record";
const CLE_RUN = (seed: string) => `cendres:run:${seed}`;

function disponible(): boolean {
  try {
    return typeof window !== "undefined" && !!window.localStorage;
  } catch {
    return false;
  }
}

function lire(cle: string): string | null {
  if (!disponible()) return null;
  try {
    return window.localStorage.getItem(cle);
  } catch {
    return null;
  }
}

function ecrire(cle: string, valeur: string): void {
  if (!disponible()) return;
  try {
    window.localStorage.setItem(cle, valeur);
  } catch {
    /* quota plein ou stockage refusé : la partie continue sans persistance */
  }
}

function effacer(cle: string): void {
  if (!disponible()) return;
  try {
    window.localStorage.removeItem(cle);
  } catch {
    /* idem */
  }
}

function nombre(cle: string): number {
  const brut = lire(cle);
  const valeur = brut === null ? 0 : Number(brut);
  return Number.isFinite(valeur) && valeur >= 0 ? valeur : 0;
}

export function lireCendres(): number {
  return nombre(CLE_CENDRES);
}

export function ecrireCendres(total: number): void {
  ecrire(CLE_CENDRES, String(total));
}

export function lireRecord(): number {
  return nombre(CLE_RECORD);
}

export function ecrireRecord(palier: number): void {
  ecrire(CLE_RECORD, String(palier));
}

/**
 * Seules les actions du joueur sont enregistrées : l'état complet est
 * reconstruit en les rejouant dans le moteur. C'est exactement ce que fera le
 * serveur en Phase 2 pour valider un score.
 */
export function lireActions(seed: string): Action[] | null {
  const brut = lire(CLE_RUN(seed));
  if (!brut) return null;
  try {
    const donnees = JSON.parse(brut);
    return Array.isArray(donnees) ? (donnees as Action[]) : null;
  } catch {
    return null;
  }
}

export function ecrireActions(seed: string, actions: readonly Action[]): void {
  ecrire(CLE_RUN(seed), JSON.stringify(actions));
}

export function effacerActions(seed: string): void {
  effacer(CLE_RUN(seed));
}
