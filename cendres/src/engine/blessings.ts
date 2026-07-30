import type { BenedictionDef, BenedictionId } from "./types";

/** Les 8 bénédictions de la Phase 0. Une bénédiction ne se prend qu'une fois. */
export const BENEDICTIONS: readonly BenedictionDef[] = [
  {
    id: "vigueur",
    nom: "Vigueur",
    texte: "+15 PV max à toute l'équipe, et soigne d'autant.",
  },
  {
    id: "trait-juste",
    nom: "Trait juste",
    texte: "+3 ATK aux âmes à Distance.",
  },
  {
    id: "fer-aiguise",
    nom: "Fer aiguisé",
    texte: "+4 ATK aux âmes de Mêlée.",
  },
  {
    id: "hate",
    nom: "Hâte",
    texte: "+2 VIT à toute l'équipe.",
  },
  {
    id: "second-souffle",
    nom: "Second souffle",
    texte:
      "La première âme qui meurt dans chaque combat revient à 30 % de ses PV.",
  },
  {
    id: "repit",
    nom: "Répit",
    texte: "Soigne 25 % des PV max à la fin de chaque combat.",
  },
  {
    id: "peau-de-suie",
    nom: "Peau de suie",
    texte:
      "Les 20 premiers dégâts subis par chaque âme à chaque combat sont annulés.",
  },
  {
    id: "place-supplementaire",
    nom: "Place supplémentaire",
    texte: "+1 emplacement d'équipe, au-delà de la limite de 5.",
  },
];

const PAR_ID = new Map<BenedictionId, BenedictionDef>(
  BENEDICTIONS.map((b) => [b.id, b]),
);

export function benediction(id: BenedictionId): BenedictionDef {
  const trouvee = PAR_ID.get(id);
  if (!trouvee) throw new Error(`Bénédiction inconnue : ${id}`);
  return trouvee;
}

export const IDS_BENEDICTIONS: readonly BenedictionId[] = BENEDICTIONS.map(
  (b) => b.id,
);

export const TAILLE_EQUIPE_BASE = 5;

export function tailleEquipeMax(possedees: readonly BenedictionId[]): number {
  return (
    TAILLE_EQUIPE_BASE + (possedees.includes("place-supplementaire") ? 1 : 0)
  );
}
