"use client";

import { useEffect, useMemo, useState } from "react";
import { useRunStore } from "@/store/runStore";
import { seedDuJour } from "@/lib/jour";
import { Chiffre } from "./ui";
import Accueil from "./Accueil";
import Draft from "./Draft";
import Fin from "./Fin";
import Journal from "./Journal";
import Noeud from "./Noeud";
import Piste from "./Piste";
import Placement from "./Placement";

/**
 * Orchestrateur de l'interface : choisit l'écran d'après la phase du moteur.
 * Aucune règle de jeu ici — chaque interaction devient une action envoyée au
 * store, qui la transmet au moteur.
 */
export default function Jeu() {
  const { seed, etat, actions, cendresTotal, record, pret, initialiser, jouer, recommencer } =
    useRunStore();
  const [enJeu, setEnJeu] = useState(false);

  // La date est lue ici, jamais dans le moteur.
  useEffect(() => {
    initialiser(seedDuJour(new Date()));
  }, [initialiser]);

  const uidsAllies = useMemo(
    () => new Set((etat?.equipe ?? []).map((m) => m.uid)),
    [etat],
  );

  if (!pret || !etat || !seed) {
    return (
      <main className="mx-auto w-full max-w-md px-4">
        <p className="pt-16 text-sm text-os-terne">Les braises s&apos;allument…</p>
      </main>
    );
  }

  if (!enJeu && !etat.termine) {
    return (
      <main className="mx-auto w-full max-w-md px-4">
        <Accueil
          seed={seed}
          cendres={cendresTotal}
          record={record}
          reprise={actions.length > 0}
          onDescendre={() => setEnJeu(true)}
        />
      </main>
    );
  }

  if (etat.termine) {
    return (
      <main className="mx-auto w-full max-w-md px-4">
        <Fin
          etat={etat}
          cendresTotal={cendresTotal}
          record={record}
          onRecommencer={() => {
            recommencer();
            setEnJeu(true);
          }}
          onAccueil={() => {
            recommencer();
            setEnJeu(false);
          }}
        />
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 py-4">
      <header className="shrink-0">
        <div className="mb-2 flex items-baseline justify-between">
          <span className="font-titre text-sm tracking-wide text-os">CENDRES</span>
          <span className="text-[11px] text-os-terne">
            Cendres <Chiffre className="text-cire">{etat.cendres}</Chiffre>
          </span>
        </div>
        {etat.palier > 0 && (
          <Piste paliers={etat.structure.paliers} courant={etat.palier} />
        )}
      </header>

      <div className="flex min-h-0 flex-1 flex-col pt-5">
        {etat.phase === "draft" && (
          <Draft
            offres={etat.structure.draft}
            onValider={(choix) => jouer({ type: "draft", choix })}
          />
        )}

        {etat.phase === "placement" && (
          <Placement
            etat={etat}
            onEngager={(positions) => jouer({ type: "placer", positions })}
          />
        )}

        {etat.phase === "resolution" && etat.journal && (
          <Journal
            journal={etat.journal}
            uidsAllies={uidsAllies}
            onContinuer={() => jouer({ type: "continuer" })}
          />
        )}

        {etat.phase === "noeud" && <Noeud etat={etat} onAction={jouer} />}
      </div>
    </main>
  );
}
