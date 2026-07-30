/**
 * Calcul de la seed du jour.
 *
 * Volontairement en dehors de `/engine` : le moteur ne doit jamais lire
 * l'horloge. On lui passe la seed déjà calculée.
 */

/** Seed = date UTC au format AAAA-MM-JJ. */
export function seedDuJour(maintenant: Date): string {
  return maintenant.toISOString().slice(0, 10);
}

const MOIS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

/** « 2026-01-01 » → « 1ᵉʳ janvier 2026 ». Formatage manuel : `Intl` varie d'un appareil à l'autre. */
export function libelleDate(seed: string): string {
  const [annee, mois, jour] = seed.split("-").map(Number);
  const numero = jour === 1 ? "1ᵉʳ" : String(jour);
  return `${numero} ${MOIS[mois - 1]} ${annee}`;
}
