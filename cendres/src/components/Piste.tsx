"use client";

import type { PalierDef } from "@/engine";
import { Chiffre } from "./ui";

const SYMBOLES: Record<string, string> = {
  combat: "combat",
  elite: "élite",
  boss: "boss",
  choix: "carrefour",
  recrutement: "recrutement",
};

/**
 * La carte des 12 paliers, réduite à une piste qui tient en portrait.
 * Elle reste visible pendant toute la descente.
 */
export default function Piste({
  paliers,
  courant,
}: {
  paliers: readonly PalierDef[];
  courant: number;
}) {
  const actuel = paliers[courant - 1];

  return (
    <div>
      <ol className="flex items-center gap-[3px]" aria-label="Progression de la descente">
        {paliers.map((palier) => {
          const passe = palier.numero < courant;
          const ici = palier.numero === courant;
          const majeur = palier.type === "elite" || palier.type === "boss";

          return (
            <li
              key={palier.numero}
              aria-current={ici ? "step" : undefined}
              title={`Palier ${palier.numero} — ${SYMBOLES[palier.type]}`}
              className={`flex h-6 flex-1 items-center justify-center rounded-[2px] border text-[10px] ${
                ici
                  ? "border-cire bg-cire text-suie"
                  : passe
                    ? "border-rouille/60 bg-rouille/30 text-os-terne"
                    : majeur
                      ? "border-sang/70 bg-sang/20 text-os-terne"
                      : "border-cendre-clair bg-cendre/50 text-cendre-clair"
              }`}
            >
              <Chiffre>{palier.numero}</Chiffre>
            </li>
          );
        })}
      </ol>
      {actuel && (
        <p className="mt-1.5 text-[11px] uppercase tracking-[0.18em] text-os-terne">
          Palier <Chiffre className="text-os">{courant}</Chiffre> — {actuel.titre}
        </p>
      )}
    </div>
  );
}
