/**
 * Générateur pseudo-aléatoire déterministe.
 *
 * Règle absolue du projet : aucun `Math.random()` nulle part. Tout l'aléatoire
 * du jeu passe par un `Rng` créé à partir d'une seed textuelle, et le `Rng` est
 * toujours passé en paramètre — jamais importé comme singleton global.
 */

export type Rng = () => number;

/** Hachage xmur3 : transforme une seed textuelle en entier 32 bits non signé. */
export function hacherSeed(texte: string): number {
  let h = 1779033703 ^ texte.length;
  for (let i = 0; i < texte.length; i++) {
    h = Math.imul(h ^ texte.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^= h >>> 16) >>> 0;
}

/** mulberry32 : PRNG 32 bits, rapide, à état minimal, reproductible partout. */
export function mulberry32(graine: number): Rng {
  let a = graine >>> 0;
  return function suivant(): number {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Crée un Rng à partir d'une chaîne de canal.
 *
 * Les canaux (`"2026-01-01|combat|6"`, `"2026-01-01|run"`, …) isolent chaque
 * usage : la génération du palier 6 ne dépend pas du nombre de tirages
 * consommés au palier 5. C'est ce qui rend la rejouabilité robuste quand on
 * ajoute une règle plus tard.
 */
export function creerRng(canal: string): Rng {
  return mulberry32(hacherSeed(canal));
}

/** Entier dans [0, borneExclusive). */
export function entier(rng: Rng, borneExclusive: number): number {
  return Math.floor(rng() * borneExclusive);
}

/** Un élément au hasard. La liste ne doit pas être vide. */
export function choisir<T>(rng: Rng, liste: readonly T[]): T {
  return liste[entier(rng, liste.length)];
}

/** Fisher-Yates. Retourne une nouvelle liste, n'altère pas l'entrée. */
export function melanger<T>(rng: Rng, liste: readonly T[]): T[] {
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = entier(rng, i + 1);
    const tampon = copie[i];
    copie[i] = copie[j];
    copie[j] = tampon;
  }
  return copie;
}

/** `n` éléments distincts tirés au hasard. */
export function echantillon<T>(rng: Rng, liste: readonly T[], n: number): T[] {
  return melanger(rng, liste).slice(0, n);
}
