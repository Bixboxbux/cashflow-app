import { create } from "zustand";
import { appliquerAction, nouvelleRun, type Action, type EtatRun } from "@/engine";
import {
  ecrireActions,
  ecrireCendres,
  ecrireRecord,
  effacerActions,
  lireActions,
  lireCendres,
  lireRecord,
} from "@/lib/stockage";

/**
 * Le store orchestre le moteur — il n'applique aucune règle de jeu lui-même.
 *
 * Il ne conserve que la seed et la liste des actions ; l'état de la run est
 * toujours le résultat de `appliquerAction` appliqué depuis le début. Un
 * rechargement de page rejoue simplement les actions enregistrées.
 */
interface StoreRun {
  seed: string | null;
  etat: EtatRun | null;
  actions: Action[];
  cendresTotal: number;
  record: number;
  pret: boolean;

  initialiser: (seed: string) => void;
  jouer: (action: Action) => void;
  recommencer: () => void;
}

/** Rejoue une liste d'actions ; en cas d'incohérence, repart d'une run neuve. */
function rejouer(seed: string, actions: readonly Action[]): { etat: EtatRun; actions: Action[] } {
  let etat = nouvelleRun(seed);
  const valides: Action[] = [];
  for (const action of actions) {
    try {
      etat = appliquerAction(etat, action);
      valides.push(action);
    } catch {
      // Enregistrement d'une version antérieure du jeu : on garde ce qui passe.
      break;
    }
  }
  return { etat, actions: valides };
}

export const useRunStore = create<StoreRun>((set, get) => ({
  seed: null,
  etat: null,
  actions: [],
  cendresTotal: 0,
  record: 0,
  pret: false,

  initialiser: (seed) => {
    const enregistrees = lireActions(seed) ?? [];
    const { etat, actions } = rejouer(seed, enregistrees);
    set({
      seed,
      etat,
      actions,
      cendresTotal: lireCendres(),
      record: lireRecord(),
      pret: true,
    });
  },

  jouer: (action) => {
    const { etat, seed, actions } = get();
    if (!etat || !seed) return;

    const suivant = appliquerAction(etat, action);
    const journal = [...actions, action];
    ecrireActions(seed, journal);

    const majuscules: Partial<StoreRun> = { etat: suivant, actions: journal };

    // Les Cendres et le record ne sont consignés qu'à la fin de la descente.
    if (suivant.termine && !etat.termine) {
      const total = get().cendresTotal + suivant.cendres;
      ecrireCendres(total);
      majuscules.cendresTotal = total;

      if (suivant.palierAtteint > get().record) {
        ecrireRecord(suivant.palierAtteint);
        majuscules.record = suivant.palierAtteint;
      }
    }

    set(majuscules as StoreRun);
  },

  recommencer: () => {
    const { seed } = get();
    if (!seed) return;
    effacerActions(seed);
    set({ etat: nouvelleRun(seed), actions: [] });
  },
}));
