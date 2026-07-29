import type { Rank } from '@/types/game';

// Table d'Aspects tirés à l'Éveil (fin du Premier Cauchemar).
// Le descriptor est volontairement elliptique : il se révèle en jouant.
// Les abilities sont débloquées AUX PALIERS de rang (jamais via un arbre).
export interface AspectDef {
  id: string;
  name: string;
  descriptor: string;
  weight: number;
  abilities: Partial<Record<Rank, string>>;
}

export const ASPECTS: AspectDef[] = [
  {
    id: 'shadow',
    name: 'Ombre',
    descriptor: "Un fil noir sous les côtes. Il tire quand la lumière baisse.",
    weight: 20,
    abilities: {
      Awakened: "Pas d'Ombre — glisser d'une ombre à l'autre sans être vu",
      Ascended: 'Manteau de Nuit — porter la pénombre comme une seconde peau',
    },
  },
  {
    id: 'mirror',
    name: 'Reflet',
    descriptor: "Les surfaces polies te regardent une seconde de trop.",
    weight: 20,
    abilities: {
      Awakened: "Écho de Verre — montrer à l'ennemi son propre geste, une seconde avant",
      Ascended: 'Double Poli — laisser un reflet tenir ta place un instant',
    },
  },
  {
    id: 'ash',
    name: 'Cendre',
    descriptor: 'Une chaleur grise dans les paumes, comme un feu déjà éteint.',
    weight: 20,
    abilities: {
      Awakened: 'Braise Dormante — tes mains ne craignent ni le feu ni le froid',
      Ascended: 'Souffle Gris — éteindre une flamme, une colère, une vie qui vacille',
    },
  },
  {
    id: 'thorn',
    name: 'Épine',
    descriptor: 'Une ligne verte court sous ta peau. Elle cherche la terre.',
    weight: 20,
    abilities: {
      Awakened: 'Ronce Vive — le sang versé près de toi prend racine',
      Ascended: 'Haie Hurlante — dresser un mur de ronces là où tu as saigné',
    },
  },
  {
    id: 'lantern',
    name: 'Lanterne',
    descriptor: 'Au creux de ta main, une lueur bat. Personne d’autre ne la voit.',
    weight: 20,
    abilities: {
      Awakened: 'Lueur Fidèle — une lumière que toi seul vois éclaire le vrai chemin',
      Ascended: 'Phare Intérieur — ta lueur guide ou aveugle, à ton choix',
    },
  },
];
