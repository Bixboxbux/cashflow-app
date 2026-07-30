/**
 * CENDRES — moteur de jeu.
 *
 * TypeScript pur. Ce dossier n'importe jamais rien de `/app`, `/components` ou
 * `/store`, n'utilise pas `Math.random()` et ne lit jamais l'horloge : la date
 * est calculée en dehors et passée en argument. Toutes les fonctions exportées
 * ici sont pures — mêmes entrées, mêmes sorties, sur n'importe quel appareil.
 */

export * from "./types";
export * from "./rng";
export * from "./souls";
export * from "./blessings";
export * from "./equipe";
export * from "./combat";
export * from "./run";
