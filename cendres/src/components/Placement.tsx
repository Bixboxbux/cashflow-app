"use client";

import { useMemo, useState } from "react";
import {
  ame,
  placementParDefaut,
  statsEffectives,
  type EtatRun,
  type PalierDef,
} from "@/engine";
import { BarreVie, Bouton, Chiffre, Enseigne } from "./ui";

type Positions = Record<string, [number, number]>;

const LIGNES = [0, 1, 2];

function Case({
  children,
  onClick,
  selectionnee,
  vide,
  ariaLabel,
}: {
  children?: React.ReactNode;
  onClick?: () => void;
  selectionnee?: boolean;
  vide?: boolean;
  ariaLabel: string;
}) {
  const classes = `flex h-16 flex-col justify-center rounded-sm border px-1.5 py-1 text-left transition-colors ${
    selectionnee
      ? "border-cire bg-cendre"
      : vide
        ? "border-dashed border-cendre-clair bg-transparent"
        : "border-rouille/50 bg-cendre/70"
  }`;

  if (!onClick) {
    return (
      <div className={classes} aria-label={ariaLabel}>
        {children}
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={selectionnee}
      className={`${classes} hover:border-cire/60`}
    >
      {children}
    </button>
  );
}

function Tuile({
  nom,
  pv,
  pvMax,
  atk,
  ennemi,
}: {
  nom: string;
  pv: number;
  pvMax: number;
  atk: number;
  ennemi?: boolean;
}) {
  return (
    <>
      <div className="flex items-baseline justify-between gap-1">
        <span
          className={`truncate text-[11px] leading-tight ${ennemi ? "text-os-terne" : "text-os"}`}
        >
          {nom}
        </span>
        <Chiffre className="shrink-0 text-[10px] text-cire">{atk}</Chiffre>
      </div>
      <div className="mt-1">
        <BarreVie pv={pv} pvMax={pvMax} />
      </div>
      <Chiffre className="mt-0.5 text-[9px] text-os-terne">
        {pv}/{pvMax}
      </Chiffre>
    </>
  );
}

/** Grille adverse, en lecture seule. Sa colonne avant est en bas, face à la nôtre. */
function GrilleEnnemie({ palier }: { palier: PalierDef }) {
  return (
    <div className="flex flex-col gap-1.5">
      {[2, 1, 0].map((colonne) => (
        <div key={colonne} className="grid grid-cols-3 gap-1.5">
          {LIGNES.map((ligne) => {
            const ennemi = palier.ennemis.find(
              (e) => e.ligne === ligne && e.colonne === colonne,
            );
            if (!ennemi) {
              return (
                <Case key={ligne} vide ariaLabel={`Case adverse vide`}>
                  <span />
                </Case>
              );
            }
            return (
              <Case
                key={ligne}
                ariaLabel={`${ennemi.nom}, ${ennemi.pvMax} points de vie, ${ennemi.atk} attaque`}
              >
                <Tuile
                  nom={ame(ennemi.defId).court}
                  pv={ennemi.pvMax}
                  pvMax={ennemi.pvMax}
                  atk={ennemi.atk}
                  ennemi
                />
              </Case>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/**
 * Placement avant combat. Une âme se sélectionne d'un appui, puis se déplace
 * ou s'échange d'un second appui — pas de glisser-déposer, qui tient mal sur
 * un téléphone.
 */
export default function Placement({
  etat,
  onEngager,
}: {
  etat: EtatRun;
  onEngager: (positions: Positions) => void;
}) {
  const palier = etat.structure.paliers[etat.palier - 1];
  const [positions, setPositions] = useState<Positions>(() =>
    placementParDefaut(etat.equipe),
  );
  const [selection, setSelection] = useState<string | null>(null);

  const stats = useMemo(
    () =>
      Object.fromEntries(
        etat.equipe.map((m) => [m.uid, statsEffectives(m.defId, etat.benedictions)]),
      ),
    [etat.equipe, etat.benedictions],
  );

  const occupant = (ligne: number, colonne: number) =>
    etat.equipe.find((m) => {
      const p = positions[m.uid];
      return p && p[0] === ligne && p[1] === colonne;
    }) ?? null;

  function toucherCase(ligne: number, colonne: number) {
    const present = occupant(ligne, colonne);

    if (selection === null) {
      if (present) setSelection(present.uid);
      return;
    }

    if (present && present.uid === selection) {
      setSelection(null);
      return;
    }

    setPositions((actuelles) => {
      const suivantes = { ...actuelles };
      const depart = suivantes[selection];
      suivantes[selection] = [ligne, colonne];
      if (present) suivantes[present.uid] = depart;
      return suivantes;
    });
    setSelection(null);
  }

  return (
    <div className="flex flex-col gap-4">
      <section>
        <Enseigne>{palier.type === "combat" ? "Adversaires" : palier.titre}</Enseigne>
        <GrilleEnnemie palier={palier} />
      </section>

      <div className="flex items-center gap-2" aria-hidden>
        <span className="h-px flex-1 bg-rouille" />
        <span className="text-[10px] uppercase tracking-[0.2em] text-rouille">
          Ligne de front
        </span>
        <span className="h-px flex-1 bg-rouille" />
      </div>

      <section>
        <div className="flex flex-col gap-1.5">
          {[0, 1, 2].map((colonne) => (
            <div key={colonne} className="grid grid-cols-3 gap-1.5">
              {LIGNES.map((ligne) => {
                const membre = occupant(ligne, colonne);
                if (!membre) {
                  return (
                    <Case
                      key={ligne}
                      vide
                      onClick={() => toucherCase(ligne, colonne)}
                      ariaLabel={`Case libre, ligne ${ligne + 1}, colonne ${colonne + 1}`}
                    >
                      <span />
                    </Case>
                  );
                }
                const s = stats[membre.uid];
                return (
                  <Case
                    key={ligne}
                    onClick={() => toucherCase(ligne, colonne)}
                    selectionnee={selection === membre.uid}
                    ariaLabel={`${ame(membre.defId).nom}, ${membre.pv} points de vie sur ${s.pvMax}, ligne ${ligne + 1}, colonne ${colonne + 1}`}
                  >
                    <Tuile
                      nom={ame(membre.defId).court}
                      pv={membre.pv}
                      pvMax={s.pvMax}
                      atk={s.atk}
                    />
                  </Case>
                );
              })}
            </div>
          ))}
        </div>

        <p className="mt-2 text-[11px] leading-snug text-os-terne">
          {selection
            ? "Touchez une case pour déplacer l'âme, ou une autre âme pour les échanger."
            : "Colonne du haut = avant. Touchez une âme pour la déplacer."}
        </p>
      </section>

      <Bouton onClick={() => onEngager(positions)}>Engager le combat</Bouton>
    </div>
  );
}
