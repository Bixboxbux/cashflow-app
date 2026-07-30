import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { appliquerAction, genererRun, nouvelleRun, NB_PALIERS } from "./run";
import type { Action, EvenementCombat } from "./types";

/**
 * Liste d'actions codée en dur pour la seed 2026-01-01.
 *
 * Elle traverse volontairement tous les mécanismes du jeu : draft, combats
 * simples, élites, autel, marchand (soin puis échange), recrutement, et boss.
 */
const ACTIONS: readonly Action[] = [
  { type: "draft", choix: ["recitante", "veuve-suie", "porte-deuil"] },
  {
    type: "placer",
    positions: {
      "recitante-0-0": [1, 2],
      "veuve-suie-0-1": [0, 2],
      "porte-deuil-0-2": [1, 0],
    },
  },
  { type: "continuer" },
  {
    type: "placer",
    positions: {
      "recitante-0-0": [1, 2],
      "veuve-suie-0-1": [0, 2],
      "porte-deuil-0-2": [1, 0],
    },
  },
  { type: "continuer" },
  { type: "noeud", choix: "marchand" },
  { type: "marchand", option: "soin" },
  { type: "recruter", choix: "bref" },
  {
    type: "placer",
    positions: {
      "recitante-0-0": [1, 2],
      "veuve-suie-0-1": [0, 2],
      "porte-deuil-0-2": [1, 0],
      "bref-4-0": [0, 0],
    },
  },
  { type: "continuer" },
  {
    type: "placer",
    positions: {
      "recitante-0-0": [1, 2],
      "veuve-suie-0-1": [0, 2],
      "porte-deuil-0-2": [1, 0],
      "bref-4-0": [0, 0],
    },
  },
  { type: "continuer" },
  { type: "noeud", choix: "autel" },
  { type: "benediction", id: "fer-aiguise" },
  { type: "recruter", choix: "compteur-os" },
  {
    type: "placer",
    positions: {
      "recitante-0-0": [1, 2],
      "veuve-suie-0-1": [0, 2],
      "porte-deuil-0-2": [1, 0],
      "bref-4-0": [0, 0],
      "compteur-os-8-0": [2, 2],
    },
  },
  { type: "continuer" },
  {
    type: "placer",
    positions: {
      "recitante-0-0": [1, 2],
      "veuve-suie-0-1": [0, 2],
      "porte-deuil-0-2": [1, 0],
      "bref-4-0": [0, 0],
      "compteur-os-8-0": [2, 2],
    },
  },
  { type: "continuer" },
  { type: "noeud", choix: "marchand" },
  { type: "marchand", option: "echange" },
  { type: "echange", renvoyee: "recitante-0-0", recrutee: "aiguilleur" },
  {
    type: "placer",
    positions: {
      "aiguilleur-11-0": [1, 2],
      "veuve-suie-0-1": [0, 2],
      "porte-deuil-0-2": [1, 0],
      "bref-4-0": [0, 0],
      "compteur-os-8-0": [2, 2],
    },
  },
  { type: "continuer" },
];

interface Trace {
  journaux: EvenementCombat[][];
  palierAtteint: number;
  cendres: number;
  equipe: Array<{ uid: string; pv: number }>;
  benedictions: string[];
  termine: boolean;
  victoire: boolean;
}

/** Rejoue la run et retourne tout ce qu'elle a produit : journaux et état final. */
function rejouer(seed: string, actions: readonly Action[]): Trace {
  let etat = nouvelleRun(seed);
  const journaux: EvenementCombat[][] = [];

  for (const action of actions) {
    etat = appliquerAction(etat, action);
    if (etat.phase === "resolution" && etat.journal) {
      journaux.push(etat.journal.evenements);
    }
  }

  return {
    journaux,
    palierAtteint: etat.palierAtteint,
    cendres: etat.cendres,
    equipe: etat.equipe.map((a) => ({ uid: a.uid, pv: a.pv })),
    benedictions: [...etat.benedictions],
    termine: etat.termine,
    victoire: etat.victoire,
  };
}

describe("déterminisme", () => {
  it("deux runs identiques produisent des journaux strictement égaux", () => {
    const premiere = rejouer("2026-01-01", ACTIONS);
    const seconde = rejouer("2026-01-01", ACTIONS);

    expect(seconde).toEqual(premiere);
    expect(JSON.stringify(seconde)).toBe(JSON.stringify(premiere));
  });

  it("la liste d'actions traverse bien toute la descente", () => {
    const trace = rejouer("2026-01-01", ACTIONS);

    expect(trace.palierAtteint).toBe(NB_PALIERS);
    // Paliers 1, 2, 5, 6, 9, 10 et 12.
    expect(trace.journaux).toHaveLength(7);
    expect(trace.benedictions).toEqual(["fer-aiguise"]);
    for (const journal of trace.journaux) {
      expect(journal.length).toBeGreaterThan(0);
      expect(journal[0].type).toBe("debut_combat");
      expect(journal.at(-1)?.type).toBeDefined();
    }
  });

  it("la structure de run ne dépend que de la seed", () => {
    expect(genererRun("2026-01-01")).toEqual(genererRun("2026-01-01"));
    expect(genererRun("2026-01-02")).not.toEqual(genererRun("2026-01-01"));
  });

  it("le moteur n'utilise jamais Math.random ni l'horloge", () => {
    const dossier = __dirname;
    const fichiers = readdirSync(dossier).filter(
      (f) => f.endsWith(".ts") && !f.endsWith(".test.ts"),
    );
    expect(fichiers.length).toBeGreaterThan(0);

    for (const fichier of fichiers) {
      // Les commentaires sont retirés : ils citent ces interdits pour les expliquer.
      const code = readFileSync(join(dossier, fichier), "utf8")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\/\/.*$/gm, "");
      expect(code, `${fichier} utilise Math.random`).not.toContain("Math.random");
      expect(code, `${fichier} lit l'horloge`).not.toContain("Date.now");
      expect(code, `${fichier} lit l'horloge`).not.toContain("new Date");
      expect(code, `${fichier} dépend de la locale`).not.toContain("localeCompare");
    }
  });

  it("le moteur n'importe rien de l'interface", () => {
    const dossier = __dirname;
    const fichiers = readdirSync(dossier).filter((f) => f.endsWith(".ts"));

    for (const fichier of fichiers) {
      const source = readFileSync(join(dossier, fichier), "utf8");
      for (const interdit of ["react", "next", "zustand", "@/app", "@/components", "@/store"]) {
        expect(source, `${fichier} importe ${interdit}`).not.toMatch(
          new RegExp(`from\\s+["'][^"']*${interdit}`),
        );
      }
    }
  });
});
