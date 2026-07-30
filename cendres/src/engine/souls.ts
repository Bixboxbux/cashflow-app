import type { AmeDef, PassiveId } from "./types";

/** Les 12 âmes. Données pures, jamais modifiées en cours de partie. */
export const AMES: readonly AmeDef[] = [
  {
    id: "porte-deuil",
    nom: "Le Porte-Deuil",
    court: "Deuil",
    pv: 120,
    atk: 12,
    vit: 4,
    portee: "Mêlée",
    passive: "porte-deuil",
    texte: "Les alliés de sa colonne subissent 3 dégâts de moins par attaque.",
  },
  {
    id: "ecorche",
    nom: "L'Écorché",
    court: "Écorché",
    pv: 95,
    atk: 18,
    vit: 5,
    portee: "Mêlée",
    passive: "ecorche",
    texte: "Gagne +2 ATK à chaque fois qu'il subit des dégâts.",
  },
  {
    id: "souche",
    nom: "La Souche",
    court: "Souche",
    pv: 140,
    atk: 8,
    vit: 2,
    portee: "Mêlée",
    passive: "souche",
    texte: "Les attaques de mêlée ennemies le ciblent en priorité.",
  },
  {
    id: "cendreux",
    nom: "Le Cendreux",
    court: "Cendreux",
    pv: 100,
    atk: 14,
    vit: 6,
    portee: "Mêlée",
    passive: "cendreux",
    texte:
      "À sa mort, inflige 20 dégâts à toutes les âmes ennemies de la colonne avant.",
  },
  {
    id: "faux-basse",
    nom: "La Faux Basse",
    court: "Faux",
    pv: 60,
    atk: 26,
    vit: 9,
    portee: "Mêlée",
    passive: "faux-basse",
    texte: "Frappe deux fois si sa cible est sous la moitié de ses PV.",
  },
  {
    id: "aiguilleur",
    nom: "L'Aiguilleur",
    court: "Aiguille",
    pv: 55,
    atk: 22,
    vit: 11,
    portee: "Distance",
    passive: "aiguilleur",
    texte: "Ses dégâts ignorent toute réduction.",
  },
  {
    id: "veuve-suie",
    nom: "La Veuve de Suie",
    court: "Veuve",
    pv: 50,
    atk: 20,
    vit: 8,
    portee: "Distance",
    passive: "veuve-suie",
    texte:
      "Applique Brûlure : 5 dégâts au début du tour suivant, non cumulable.",
  },
  {
    id: "bref",
    nom: "Le Bref",
    court: "Bref",
    pv: 45,
    atk: 30,
    vit: 13,
    portee: "Mêlée",
    passive: "bref",
    texte: "Perd 3 VIT à la fin de chaque tour.",
  },
  {
    id: "recitante",
    nom: "La Récitante",
    court: "Récitante",
    pv: 65,
    atk: 10,
    vit: 7,
    portee: "Distance",
    passive: "recitante",
    texte: "En fin de tour, rend 10 PV à l'allié le plus blessé.",
  },
  {
    id: "compteur-os",
    nom: "Le Compteur d'Os",
    court: "Compteur",
    pv: 70,
    atk: 12,
    vit: 6,
    portee: "Distance",
    passive: "compteur-os",
    texte: "Chaque mort, alliée ou ennemie, donne +2 ATK à toute son équipe.",
  },
  {
    id: "sourde",
    nom: "La Sourde",
    court: "Sourde",
    pv: 80,
    atk: 9,
    vit: 3,
    portee: "Distance",
    passive: "sourde",
    texte: "Les alliés de sa ligne subissent 20 % de dégâts en moins.",
  },
  {
    id: "marcheur-gris",
    nom: "Le Marcheur Gris",
    court: "Marcheur",
    pv: 75,
    atk: 15,
    vit: 10,
    portee: "Distance",
    passive: "marcheur-gris",
    texte: "Échange sa place avec l'allié le plus blessé au début du combat.",
  },
];

const PAR_ID = new Map<PassiveId, AmeDef>(AMES.map((a) => [a.id, a]));

export function ame(id: PassiveId): AmeDef {
  const trouvee = PAR_ID.get(id);
  if (!trouvee) throw new Error(`Âme inconnue : ${id}`);
  return trouvee;
}

export const IDS_AMES: readonly PassiveId[] = AMES.map((a) => a.id);
