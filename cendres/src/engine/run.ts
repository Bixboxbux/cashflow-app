import { tailleEquipeMax } from "./blessings";
import { simulerCombat } from "./combat";
import {
  CASES_DISTANCE,
  CASES_MELEE,
  construireAllies,
  construireEnnemis,
  nouvelleAme,
  statsEffectives,
} from "./equipe";
import { creerRng, echantillon, hacherSeed, melanger, type Rng } from "./rng";
import { ame, IDS_AMES } from "./souls";
import { IDS_BENEDICTIONS } from "./blessings";
import type {
  Action,
  AmeEnJeu,
  BenedictionId,
  EnnemiDef,
  EtatRun,
  JournalCombat,
  PalierDef,
  PassiveId,
  PhaseRun,
  StructureRun,
  TypePalier,
} from "./types";

export const NB_PALIERS = 12;
export const TAILLE_DRAFT = 6;
export const TAILLE_EQUIPE_DEPART = 3;

/** Structure fixe de la descente. */
const PLAN: readonly TypePalier[] = [
  "combat", // 1
  "combat", // 2
  "choix", // 3
  "recrutement", // 4
  "combat", // 5
  "elite", // 6
  "choix", // 7
  "recrutement", // 8
  "combat", // 9
  "elite", // 10
  "choix", // 11
  "boss", // 12
];

const TITRES: Record<TypePalier, string> = {
  combat: "Combat",
  elite: "Élite",
  boss: "Boss",
  choix: "Carrefour",
  recrutement: "Recrutement",
};

/**
 * Nombre d'adversaires par palier de combat. Le boss compte dans le total.
 * L'équipe passe de 3 âmes à 4 au palier 4, puis à 5 au palier 8 : les
 * effectifs adverses suivent cette montée.
 */
const EFFECTIFS: Record<number, number> = {
  1: 2,
  2: 2,
  5: 3,
  6: 3,
  9: 4,
  10: 3,
  12: 4,
};

/**
 * Les ennemis sont des échos : des copies affaiblies des mêmes âmes. Sans ce
 * facteur, un combat à effectifs égaux est perdu d'avance, puisque l'équipe
 * arrive entamée par les paliers précédents alors que les échos sont neufs.
 */
const ECHO_PV = 0.7;
const ECHO_ATK = 0.52;

/** Montée de difficulté par palier, appliquée par-dessus le facteur d'écho. */
const CROISSANCE_PV = 0.05;
const CROISSANCE_ATK = 0.03;

export const CENDRES_PAR_TYPE: Record<string, number> = {
  combat: 10,
  elite: 25,
  boss: 100,
};

function placerSurGrille(
  defIds: readonly PassiveId[],
): Array<{ defId: PassiveId; ligne: number; colonne: number }> {
  const occupees = new Set<string>();
  return defIds.map((defId) => {
    const preferences =
      ame(defId).portee === "Mêlée" ? CASES_MELEE : CASES_DISTANCE;
    const libre =
      preferences.find(([l, c]) => !occupees.has(`${l},${c}`)) ?? [0, 0];
    occupees.add(`${libre[0]},${libre[1]}`);
    return { defId, ligne: libre[0], colonne: libre[1] };
  });
}

/**
 * Les ennemis sont tirés des mêmes 12 âmes que l'équipe : sans forme distincte,
 * le journal deviendrait illisible (« Le Marcheur Gris frappe Le Marcheur Gris »).
 * Un préfixe court les sépare d'un coup d'œil, et évite tout accord de genre.
 */
function nomEnnemi(defId: PassiveId, type: TypePalier): string {
  const court = ame(defId).court;
  if (type === "boss") return `Brasier · ${court}`;
  if (type === "elite") return `Braise · ${court}`;
  return `Écho · ${court}`;
}

/**
 * Adversaires d'un palier.
 *
 * La difficulté monte avec deux multiplicateurs continus, auxquels s'ajoutent
 * les bonus fixes du brief : élite +40 % PV, boss +120 % PV et +30 % ATK.
 * La VIT n'est jamais mise à l'échelle : l'ordre du tour doit rester lisible.
 */
function genererEnnemis(numero: number, type: TypePalier, rng: Rng): EnnemiDef[] {
  if (type !== "combat" && type !== "elite" && type !== "boss") return [];

  const effectif = EFFECTIFS[numero] ?? 3;
  const tirage = echantillon(rng, IDS_AMES, effectif);
  const places = placerSurGrille(tirage);

  const echellePv = ECHO_PV * (1 + CROISSANCE_PV * (numero - 1));
  const echelleAtk = ECHO_ATK * (1 + CROISSANCE_ATK * (numero - 1));

  return places.map((place, index) => {
    const base = ame(place.defId);
    const estBoss = type === "boss" && index === 0;
    const bonusPv = estBoss ? 2.2 : type === "elite" ? 1.4 : 1;
    const bonusAtk = estBoss ? 1.3 : 1;
    const typeNom: TypePalier = estBoss ? "boss" : type === "boss" ? "combat" : type;

    return {
      uid: `e${numero}-${index}`,
      defId: place.defId,
      nom: nomEnnemi(place.defId, typeNom),
      pvMax: Math.round(base.pv * echellePv * bonusPv),
      atk: Math.round(base.atk * echelleAtk * bonusAtk),
      vit: base.vit,
      ligne: place.ligne,
      colonne: place.colonne,
    };
  });
}

/**
 * Génère la structure complète d'une run à partir de la seed du jour.
 *
 * Fonction pure et sans horloge : la date est fournie par l'appelant. Deux
 * joueurs qui ouvrent le jeu le même jour obtiennent exactement cette structure.
 */
export function genererRun(seed: string): StructureRun {
  const rngDraft = creerRng(`${seed}|draft`);
  const draft = echantillon(rngDraft, IDS_AMES, TAILLE_DRAFT);

  const paliers: PalierDef[] = PLAN.map((type, index) => {
    const numero = index + 1;
    return {
      numero,
      type,
      titre: TITRES[type],
      ennemis: genererEnnemis(numero, type, creerRng(`${seed}|ennemis|${numero}`)),
      poolBenedictions: melanger(
        creerRng(`${seed}|benedictions|${numero}`),
        IDS_BENEDICTIONS,
      ),
      poolAmes: melanger(creerRng(`${seed}|ames|${numero}`), IDS_AMES),
    };
  });

  return { seed, graine: hacherSeed(seed), draft, paliers };
}

// ---------------------------------------------------------------------------
// Machine à états de la run
// ---------------------------------------------------------------------------

function palierDe(etat: EtatRun): PalierDef {
  return etat.structure.paliers[etat.palier - 1];
}

function phasePourPalier(palier: PalierDef): PhaseRun {
  return palier.type === "choix" || palier.type === "recrutement"
    ? "noeud"
    : "placement";
}

/** Les 3 âmes proposées au recrutement : les premières du pool absentes de l'équipe. */
function offresRecrutement(
  palier: PalierDef,
  equipe: readonly AmeEnJeu[],
  nombre: number,
): PassiveId[] {
  const presentes = new Set(equipe.map((a) => a.defId));
  return palier.poolAmes.filter((id) => !presentes.has(id)).slice(0, nombre);
}

function offresAutel(
  palier: PalierDef,
  possedees: readonly BenedictionId[],
): BenedictionId[] {
  return palier.poolBenedictions.filter((id) => !possedees.includes(id)).slice(0, 2);
}

function copier(etat: EtatRun): EtatRun {
  return {
    ...etat,
    equipe: etat.equipe.map((a) => ({ ...a })),
    benedictions: [...etat.benedictions],
  };
}

/** Entre dans le palier courant et calcule la sous-phase associée. */
function entrerDansPalier(etat: EtatRun): EtatRun {
  if (etat.palier > NB_PALIERS) {
    return { ...etat, phase: "fin", termine: true, victoire: true, sousPhase: null };
  }
  const palier = palierDe(etat);
  const phase = phasePourPalier(palier);
  let sousPhase = null as EtatRun["sousPhase"];
  if (palier.type === "choix") sousPhase = { genre: "choix_noeud" };
  if (palier.type === "recrutement") {
    sousPhase = { genre: "recrutement", offres: offresRecrutement(palier, etat.equipe, 3) };
  }
  return {
    ...etat,
    phase,
    sousPhase,
    palierAtteint: Math.max(etat.palierAtteint, etat.palier),
  };
}

function palierSuivant(etat: EtatRun): EtatRun {
  const suivant = { ...etat, palier: etat.palier + 1, journal: null, sousPhase: null };
  return entrerDansPalier(suivant);
}

export function nouvelleRun(seed: string): EtatRun {
  const structure = genererRun(seed);
  return {
    seed,
    structure,
    phase: "draft",
    palier: 0,
    sousPhase: null,
    equipe: [],
    benedictions: [],
    cendres: 0,
    journal: null,
    palierAtteint: 0,
    termine: false,
    victoire: false,
  };
}

function soigner(etat: EtatRun, montant: (pvMax: number) => number): void {
  for (const membre of etat.equipe) {
    const { pvMax } = statsEffectives(membre.defId, etat.benedictions);
    membre.pv = Math.min(pvMax, membre.pv + montant(pvMax));
  }
}

/**
 * Suites d'un combat gagné, consignées dans le journal pour que l'interface
 * n'ait rien à recalculer : les âmes tombées reviennent à 1 PV, puis la
 * bénédiction Répit s'applique.
 */
function appliquerFinDeCombat(etat: EtatRun, journal: JournalCombat): void {
  for (const membre of etat.equipe) {
    if (membre.pv > 0) continue;
    membre.pv = 1;
    journal.evenements.push({
      type: "soin",
      source: membre.uid,
      cible: membre.uid,
      montant: 1,
      texte: `${ame(membre.defId).nom} rampe hors du palier.`,
    });
  }

  if (etat.benedictions.includes("repit")) {
    for (const membre of etat.equipe) {
      const { pvMax } = statsEffectives(membre.defId, etat.benedictions);
      const soin = Math.min(Math.round(pvMax * 0.25), pvMax - membre.pv);
      if (soin <= 0) continue;
      membre.pv += soin;
      journal.evenements.push({
        type: "soin",
        source: membre.uid,
        cible: membre.uid,
        montant: soin,
        texte: `Répit — ${ame(membre.defId).nom} reprend souffle.`,
      });
    }
  }
}

function verifierPlacement(
  positions: Record<string, [number, number]>,
  equipe: readonly AmeEnJeu[],
): void {
  const occupees = new Set<string>();
  for (const membre of equipe) {
    const position = positions[membre.uid];
    if (!position) throw new Error(`Âme non placée : ${membre.uid}`);
    const [ligne, colonne] = position;
    if (ligne < 0 || ligne > 2 || colonne < 0 || colonne > 2) {
      throw new Error(`Case hors grille pour ${membre.uid}`);
    }
    const cle = `${ligne},${colonne}`;
    if (occupees.has(cle)) throw new Error(`Deux âmes sur la case ${cle}`);
    occupees.add(cle);
  }
}

/**
 * Applique une action du joueur et retourne le nouvel état.
 *
 * Pure : l'état d'entrée n'est jamais modifié. `(seed, actions[])` suffit donc
 * à rejouer une partie entière — c'est la base de la validation serveur prévue
 * en Phase 2.
 */
export function appliquerAction(etatInitial: EtatRun, action: Action): EtatRun {
  const etat = copier(etatInitial);

  switch (action.type) {
    case "draft": {
      if (etat.phase !== "draft") throw new Error("Draft déjà effectué");
      if (action.choix.length !== TAILLE_EQUIPE_DEPART) {
        throw new Error(`Il faut choisir ${TAILLE_EQUIPE_DEPART} âmes`);
      }
      for (const id of action.choix) {
        if (!etat.structure.draft.includes(id)) {
          throw new Error(`Âme hors du draft : ${id}`);
        }
      }
      etat.equipe = action.choix.map((defId, index) =>
        nouvelleAme(`${defId}-0-${index}`, defId, etat.benedictions),
      );
      etat.palier = 1;
      return entrerDansPalier(etat);
    }

    case "placer": {
      if (etat.phase !== "placement") throw new Error("Pas en phase de placement");
      verifierPlacement(action.positions, etat.equipe);
      for (const membre of etat.equipe) {
        const [ligne, colonne] = action.positions[membre.uid];
        membre.ligne = ligne;
        membre.colonne = colonne;
      }

      const palier = palierDe(etat);
      const journal = simulerCombat(
        {
          allies: construireAllies(etat.equipe, etat.benedictions),
          ennemis: construireEnnemis(palier.ennemis),
          benedictions: etat.benedictions,
        },
        creerRng(`${etat.seed}|combat|${palier.numero}`),
      );

      for (const membre of etat.equipe) {
        membre.pv = journal.pvJoueur[membre.uid] ?? membre.pv;
      }

      if (journal.victoire) {
        etat.cendres += CENDRES_PAR_TYPE[palier.type] ?? 0;
        appliquerFinDeCombat(etat, journal);
      }

      etat.journal = journal;
      etat.phase = "resolution";
      return etat;
    }

    case "continuer": {
      if (etat.phase !== "resolution") throw new Error("Aucun combat à conclure");
      const journal = etat.journal;
      if (!journal) throw new Error("Journal manquant");
      if (!journal.victoire) {
        return { ...etat, phase: "fin", termine: true, victoire: false };
      }
      if (etat.palier >= NB_PALIERS) {
        return { ...etat, phase: "fin", termine: true, victoire: true };
      }
      return palierSuivant(etat);
    }

    case "noeud": {
      if (etat.sousPhase?.genre !== "choix_noeud") throw new Error("Pas à un carrefour");
      if (action.choix === "autel") {
        const offres = offresAutel(palierDe(etat), etat.benedictions);
        if (offres.length === 0) return palierSuivant(etat);
        return { ...etat, sousPhase: { genre: "autel", offres } };
      }
      return { ...etat, sousPhase: { genre: "marchand" } };
    }

    case "benediction": {
      if (etat.sousPhase?.genre !== "autel") throw new Error("Pas à l'autel");
      if (!etat.sousPhase.offres.includes(action.id)) {
        throw new Error(`Bénédiction non proposée : ${action.id}`);
      }
      etat.benedictions.push(action.id);
      // « +15 PV max à toute l'équipe, et soigne d'autant. »
      if (action.id === "vigueur") soigner(etat, () => 15);
      return palierSuivant(etat);
    }

    case "marchand": {
      if (etat.sousPhase?.genre !== "marchand") throw new Error("Pas chez le marchand");
      if (action.option === "soin") {
        soigner(etat, (pvMax) => Math.round(pvMax * 0.4));
        return palierSuivant(etat);
      }
      const offres = offresRecrutement(palierDe(etat), etat.equipe, 2);
      if (offres.length === 0) return palierSuivant(etat);
      return { ...etat, sousPhase: { genre: "marchand_echange", offres } };
    }

    case "echange": {
      if (etat.sousPhase?.genre !== "marchand_echange") throw new Error("Pas d'échange en cours");
      if (!etat.sousPhase.offres.includes(action.recrutee)) {
        throw new Error(`Âme non proposée : ${action.recrutee}`);
      }
      const index = etat.equipe.findIndex((a) => a.uid === action.renvoyee);
      if (index === -1) throw new Error(`Âme absente de l'équipe : ${action.renvoyee}`);
      const remplacante = nouvelleAme(
        `${action.recrutee}-${etat.palier}-0`,
        action.recrutee,
        etat.benedictions,
      );
      remplacante.ligne = etat.equipe[index].ligne;
      remplacante.colonne = etat.equipe[index].colonne;
      etat.equipe[index] = remplacante;
      return palierSuivant(etat);
    }

    case "recruter": {
      if (etat.sousPhase?.genre !== "recrutement") throw new Error("Pas au recrutement");
      if (action.choix === null) return palierSuivant(etat);
      if (!etat.sousPhase.offres.includes(action.choix)) {
        throw new Error(`Âme non proposée : ${action.choix}`);
      }
      if (etat.equipe.length >= tailleEquipeMax(etat.benedictions)) {
        throw new Error("Équipe complète");
      }
      etat.equipe.push(
        nouvelleAme(`${action.choix}-${etat.palier}-0`, action.choix, etat.benedictions),
      );
      return palierSuivant(etat);
    }
  }
}

/**
 * Rejoue une run entière depuis sa seed et la liste des actions du joueur.
 *
 * C'est exactement ce qu'un serveur devra faire en Phase 2 pour valider un
 * score avant de le publier au classement.
 */
export function rejouerRun(seed: string, actions: readonly Action[]): EtatRun {
  let etat = nouvelleRun(seed);
  for (const action of actions) etat = appliquerAction(etat, action);
  return etat;
}
