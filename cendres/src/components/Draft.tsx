"use client";

import { useState } from "react";
import { statsEffectives, TAILLE_EQUIPE_DEPART, type PassiveId } from "@/engine";
import CarteAme from "./CarteAme";
import { Bouton, Chiffre, Enseigne } from "./ui";

export default function Draft({
  offres,
  onValider,
}: {
  offres: readonly PassiveId[];
  onValider: (choix: PassiveId[]) => void;
}) {
  const [choix, setChoix] = useState<PassiveId[]>([]);

  function basculer(id: PassiveId) {
    setChoix((actuels) =>
      actuels.includes(id)
        ? actuels.filter((x) => x !== id)
        : actuels.length < TAILLE_EQUIPE_DEPART
          ? [...actuels, id]
          : actuels,
    );
  }

  const complet = choix.length === TAILLE_EQUIPE_DEPART;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Enseigne>Le rassemblement</Enseigne>
        <p className="text-[13px] leading-snug text-os-terne">
          Six âmes attendent au bord de la descente. Vous en emmenez{" "}
          <Chiffre className="text-os">{TAILLE_EQUIPE_DEPART}</Chiffre>.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {offres.map((id) => (
          <CarteAme
            key={id}
            defId={id}
            stats={statsEffectives(id, [])}
            selectionnee={choix.includes(id)}
            onClick={() => basculer(id)}
          />
        ))}
      </div>

      <div className="sticky bottom-0 -mx-4 bg-suie/95 px-4 pt-2 pb-4">
        <Bouton
          onClick={() => onValider(choix)}
          disabled={!complet}
          className="w-full"
        >
          {complet ? (
            "Descendre"
          ) : (
            <>
              Choisir <Chiffre>{TAILLE_EQUIPE_DEPART - choix.length}</Chiffre> âme
              {TAILLE_EQUIPE_DEPART - choix.length > 1 ? "s" : ""} de plus
            </>
          )}
        </Bouton>
      </div>
    </div>
  );
}
