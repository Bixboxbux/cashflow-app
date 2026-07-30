import type { Rng } from "./rng";
import type {
  Combattant,
  EtatCombat,
  EvenementCombat,
  JournalCombat,
} from "./types";

export const TOURS_MAX = 30;

/** Comparaison d'uid indépendante de la locale — `localeCompare` n'est pas déterministe. */
function comparerUid(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function manquant(c: Combattant): number {
  return c.pvMax - c.pv;
}

/**
 * Simule un combat entier et retourne le journal des événements.
 *
 * Fonction pure : les combattants passés en entrée ne sont jamais modifiés, et
 * tout l'aléatoire vient du `rng` fourni. Deux appels avec les mêmes entrées
 * produisent exactement le même journal — c'est ce que vérifie le test de
 * déterminisme, et c'est ce qui permettra plus tard à un serveur de rejouer une
 * partie pour valider un score.
 *
 * L'interface ne recalcule rien : elle rejoue ce journal, ligne à ligne.
 */
export function simulerCombat(etat: EtatCombat, rng: Rng): JournalCombat {
  const allies = etat.allies.map((c) => ({ ...c }));
  const ennemis = etat.ennemis.map((c) => ({ ...c }));
  const tous = [...allies, ...ennemis];
  const evenements: EvenementCombat[] = [];

  const pousser = (e: EvenementCombat) => evenements.push(e);

  if (etat.benedictions.includes("peau-de-suie")) {
    for (const a of allies) a.absorption = 20;
  }
  let secondSouffle = etat.benedictions.includes("second-souffle");

  const vivants = (camp: Combattant[]) => camp.filter((c) => c.vivant);
  const campDe = (c: Combattant) => (c.camp === "joueur" ? allies : ennemis);
  const adversesDe = (c: Combattant) => (c.camp === "joueur" ? ennemis : allies);
  const campVide = () => vivants(allies).length === 0 || vivants(ennemis).length === 0;

  pousser({
    type: "debut_combat",
    texte: `${vivants(allies).length} âmes descendent contre ${vivants(ennemis).length}.`,
  });

  // --- Marcheur Gris : échange de place au début du combat --------------------
  for (const camp of [allies, ennemis]) {
    for (const marcheur of camp) {
      if (!marcheur.vivant || marcheur.passive !== "marcheur-gris") continue;
      const candidats = camp.filter(
        (c) => c.vivant && c.uid !== marcheur.uid && manquant(c) > 0,
      );
      if (candidats.length === 0) continue;
      const blesse = [...candidats].sort(
        (a, b) =>
          manquant(b) - manquant(a) ||
          a.pv - b.pv ||
          comparerUid(a.uid, b.uid),
      )[0];
      const ligne = marcheur.ligne;
      const colonne = marcheur.colonne;
      marcheur.ligne = blesse.ligne;
      marcheur.colonne = blesse.colonne;
      blesse.ligne = ligne;
      blesse.colonne = colonne;
      pousser({
        type: "passive",
        source: marcheur.uid,
        passive: "marcheur-gris",
        texte: `${marcheur.nom} prend la place de ${blesse.nom}.`,
      });
    }
  }

  // --- Dégâts ---------------------------------------------------------------

  /**
   * Dégâts bruts d'une attaque, réductions comprises.
   * L'Aiguilleur ignore le Porte-Deuil et la Sourde ; la Peau de suie, qui est
   * une réserve d'absorption et non une réduction, s'applique quand même.
   */
  function calculerDegats(attaquant: Combattant, cible: Combattant): number {
    let degats = attaquant.atk;
    if (attaquant.passive === "aiguilleur") return Math.max(0, Math.round(degats));

    const camp = campDe(cible);
    const porteDeuils = camp.filter(
      (c) => c.vivant && c.passive === "porte-deuil" && c.colonne === cible.colonne,
    ).length;
    degats -= 3 * porteDeuils;

    const sourdes = camp.filter(
      (c) => c.vivant && c.passive === "sourde" && c.ligne === cible.ligne,
    ).length;
    for (let i = 0; i < sourdes; i++) degats *= 0.8;

    return Math.max(0, Math.round(degats));
  }

  /**
   * Applique des dégâts déjà calculés. `annoncer` reçoit le montant réellement
   * subi (après absorption) afin que la ligne du journal soit écrite avant les
   * conséquences — absorption, Écorché, mort.
   */
  function appliquerDegats(
    cible: Combattant,
    brut: number,
    annoncer?: (net: number) => void,
  ): number {
    let restant = brut;
    let absorbe = 0;
    if (cible.absorption > 0 && restant > 0) {
      absorbe = Math.min(cible.absorption, restant);
      cible.absorption -= absorbe;
      restant -= absorbe;
    }

    annoncer?.(restant);

    if (absorbe > 0) {
      pousser({
        type: "passive",
        source: cible.uid,
        passive: "peau-de-suie",
        texte: `La peau de suie de ${cible.nom} en retient ${absorbe}.`,
      });
    }

    if (restant > 0) {
      cible.pv = Math.max(0, cible.pv - restant);
      if (cible.passive === "ecorche" && cible.vivant) {
        cible.atk += 2;
        pousser({
          type: "passive",
          source: cible.uid,
          passive: "ecorche",
          texte: `${cible.nom} s'aiguise sur sa propre douleur.`,
        });
      }
    }

    if (cible.vivant && cible.pv <= 0) mourir(cible);
    return restant;
  }

  function mourir(mort: Combattant) {
    mort.vivant = false;
    mort.pv = 0;
    mort.brulure = 0;
    pousser({
      type: "mort",
      cible: mort.uid,
      texte: `${mort.nom} tombe en cendres.`,
    });

    // Le Cendreux : 20 dégâts à la colonne avant adverse.
    if (mort.passive === "cendreux") {
      const cibles = adversesDe(mort).filter((c) => c.vivant && c.colonne === 0);
      if (cibles.length > 0) {
        pousser({
          type: "passive",
          source: mort.uid,
          passive: "cendreux",
          texte: `${mort.nom} éclate sur la première ligne.`,
        });
        for (const c of cibles) {
          if (!c.vivant) continue;
          appliquerDegats(c, 20, (net) =>
            pousser({
              type: "attaque",
              source: mort.uid,
              cible: c.uid,
              degats: net,
              texte: `Les braises atteignent ${c.nom}.`,
            }),
          );
        }
      }
    }

    // Le Compteur d'Os : toute mort nourrit son équipe.
    for (const compteur of tous) {
      if (!compteur.vivant || compteur.passive !== "compteur-os") continue;
      for (const allie of campDe(compteur)) {
        if (allie.vivant) allie.atk += 2;
      }
      pousser({
        type: "passive",
        source: compteur.uid,
        passive: "compteur-os",
        texte: `${compteur.nom} inscrit un nom de plus. +2 ATK.`,
      });
    }

    // Second souffle : la première âme tombée revient, une seule fois par combat.
    if (mort.camp === "joueur" && secondSouffle) {
      secondSouffle = false;
      mort.vivant = true;
      mort.pv = Math.max(1, Math.round(mort.pvMax * 0.3));
      pousser({
        type: "passive",
        source: mort.uid,
        passive: "second-souffle",
        texte: `${mort.nom} se relève des cendres.`,
      });
    }
  }

  // --- Ciblage --------------------------------------------------------------

  function choisirCible(attaquant: Combattant): Combattant | null {
    const adverses = adversesDe(attaquant).filter((c) => c.vivant);
    if (adverses.length === 0) return null;

    if (attaquant.portee === "Distance") {
      return [...adverses].sort(
        (a, b) =>
          a.pv - b.pv ||
          a.colonne - b.colonne ||
          a.ligne - b.ligne ||
          comparerUid(a.uid, b.uid),
      )[0];
    }

    // La Souche attire toutes les attaques de mêlée.
    const souches = adverses.filter((c) => c.passive === "souche");
    if (souches.length > 0) {
      return [...souches].sort((a, b) => comparerUid(a.uid, b.uid))[0];
    }

    const colonneAvant = Math.min(...adverses.map((c) => c.colonne));
    const front = adverses.filter((c) => c.colonne === colonneAvant);
    return [...front].sort(
      (a, b) =>
        Math.abs(a.ligne - attaquant.ligne) - Math.abs(b.ligne - attaquant.ligne) ||
        a.ligne - b.ligne ||
        comparerUid(a.uid, b.uid),
    )[0];
  }

  function attaquer(attaquant: Combattant, cible: Combattant) {
    const brut = calculerDegats(attaquant, cible);
    appliquerDegats(cible, brut, (net) =>
      pousser({
        type: "attaque",
        source: attaquant.uid,
        cible: cible.uid,
        degats: net,
        texte: `${attaquant.nom} frappe ${cible.nom}.`,
      }),
    );

    // La Veuve de Suie marque sa cible. Brûlure non cumulable.
    if (attaquant.passive === "veuve-suie" && cible.vivant) {
      cible.brulure = 5;
      pousser({
        type: "passive",
        source: attaquant.uid,
        passive: "veuve-suie",
        texte: `${cible.nom} prend feu.`,
      });
    }
  }

  function agir(attaquant: Combattant) {
    const cible = choisirCible(attaquant);
    if (!cible) return;

    // La Faux Basse : condition évaluée avant la première frappe.
    const doubler =
      attaquant.passive === "faux-basse" && cible.pv * 2 < cible.pvMax;

    attaquer(attaquant, cible);

    if (doubler && attaquant.vivant) {
      pousser({
        type: "passive",
        source: attaquant.uid,
        passive: "faux-basse",
        texte: `${attaquant.nom} enchaîne sur une proie qui saigne.`,
      });
      if (cible.vivant) attaquer(attaquant, cible);
    }
  }

  // --- Boucle de tours ------------------------------------------------------

  let tour = 0;
  while (tour < TOURS_MAX && !campVide()) {
    tour++;
    pousser({ type: "debut_tour", tour, texte: `Tour ${tour}` });

    // Brûlures en début de tour.
    for (const c of tous) {
      if (!c.vivant || c.brulure <= 0) continue;
      const degats = c.brulure;
      c.brulure = 0;
      appliquerDegats(c, degats, (net) =>
        pousser({
          type: "attaque",
          source: c.uid,
          cible: c.uid,
          degats: net,
          texte: `${c.nom} se consume.`,
        }),
      );
    }

    if (!campVide()) {
      // Ordre du tour : VIT décroissante, égalités tranchées par le PRNG.
      // Une clé aléatoire est tirée pour chaque combattant vivant, dans un ordre
      // fixe, afin que le résultat ne dépende jamais de l'ordre du tableau.
      const ordre = vivants(tous)
        .map((c) => ({ c, cle: rng() }))
        .sort((a, b) => b.c.vit - a.c.vit || a.cle - b.cle)
        .map((x) => x.c);

      for (const combattant of ordre) {
        if (campVide()) break;
        if (!combattant.vivant) continue;
        agir(combattant);
      }
    }

    // Fin de tour : la Récitante veille, puis Le Bref s'essouffle.
    for (const recitante of tous) {
      if (!recitante.vivant || recitante.passive !== "recitante") continue;
      const blesses = campDe(recitante).filter((c) => c.vivant && manquant(c) > 0);
      if (blesses.length === 0) continue;
      const cible = [...blesses].sort(
        (a, b) => manquant(b) - manquant(a) || a.pv - b.pv || comparerUid(a.uid, b.uid),
      )[0];
      const soin = Math.min(10, manquant(cible));
      cible.pv += soin;
      pousser({
        type: "soin",
        source: recitante.uid,
        cible: cible.uid,
        montant: soin,
        texte: `${recitante.nom} récite pour ${cible.nom}.`,
      });
    }

    for (const bref of tous) {
      if (!bref.vivant || bref.passive !== "bref") continue;
      if (bref.vit <= 0) continue;
      bref.vit = Math.max(0, bref.vit - 3);
      pousser({
        type: "passive",
        source: bref.uid,
        passive: "bref",
        texte: `${bref.nom} ralentit.`,
      });
    }

    pousser({ type: "fin_tour", tour, texte: `Fin du tour ${tour}` });
  }

  // Une égalité — anéantissement mutuel ou limite de tours — compte comme une défaite.
  const victoire = vivants(ennemis).length === 0 && vivants(allies).length > 0;

  pousser({
    type: "fin_combat",
    victoire,
    tours: tour,
    texte: victoire
      ? "Le palier est franchi."
      : tour >= TOURS_MAX
        ? "Le temps s'épuise. La descente s'arrête ici."
        : "La descente s'arrête ici.",
  });

  const pvJoueur: Record<string, number> = {};
  for (const a of allies) pvJoueur[a.uid] = a.pv;

  return { evenements, victoire, tours: tour, pvJoueur };
}
