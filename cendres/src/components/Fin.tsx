"use client";

import { ame, benediction, statsEffectives, NB_PALIERS, type EtatRun } from "@/engine";
import { BarreVie, Bouton, Cadre, Chiffre, Enseigne } from "./ui";

export default function Fin({
  etat,
  cendresTotal,
  record,
  onRecommencer,
  onAccueil,
}: {
  etat: EtatRun;
  cendresTotal: number;
  record: number;
  onRecommencer: () => void;
  onAccueil: () => void;
}) {
  return (
    <div className="flex flex-col gap-4 py-2">
      <header>
        <p className="text-[10px] uppercase tracking-[0.22em] text-cire">
          {etat.victoire ? "La descente est achevée" : "La descente s'arrête"}
        </p>
        <h1 className="mt-1 font-titre text-3xl leading-tight text-os">
          {etat.victoire ? "Le fond est atteint." : "Les cendres se referment."}
        </h1>
      </header>

      <Cadre className="p-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.15em] text-os-terne">
              Palier atteint
            </p>
            <Chiffre className="text-3xl text-os">
              {etat.palierAtteint}
              <span className="text-lg text-cendre-clair">/{NB_PALIERS}</span>
            </Chiffre>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.15em] text-os-terne">
              Cendres gagnées
            </p>
            <Chiffre className="text-3xl text-cire">{etat.cendres}</Chiffre>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 border-t border-rouille/40 pt-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.15em] text-os-terne">
              Cendres au total
            </p>
            <Chiffre className="text-base text-os">{cendresTotal}</Chiffre>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.15em] text-os-terne">
              Meilleur palier
            </p>
            <Chiffre className="text-base text-os">
              {record}/{NB_PALIERS}
            </Chiffre>
          </div>
        </div>
      </Cadre>

      <section>
        <Enseigne>Équipe finale</Enseigne>
        <ul className="flex flex-col gap-2">
          {etat.equipe.map((membre) => {
            const stats = statsEffectives(membre.defId, etat.benedictions);
            return (
              <li
                key={membre.uid}
                className="rounded-sm border border-rouille/40 bg-cendre/50 px-3 py-2"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-titre text-[14px] text-os">
                    {ame(membre.defId).nom}
                  </span>
                  <Chiffre className="text-[12px] text-os-terne">
                    {membre.pv}/{stats.pvMax}
                  </Chiffre>
                </div>
                <div className="mt-1.5">
                  <BarreVie pv={membre.pv} pvMax={stats.pvMax} />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {etat.benedictions.length > 0 && (
        <section>
          <Enseigne>Bénédictions</Enseigne>
          <ul className="flex flex-col gap-1">
            {etat.benedictions.map((id) => (
              <li key={id} className="text-[12px] text-os-terne">
                <span className="text-os">{benediction(id).nom}</span> —{" "}
                {benediction(id).texte}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-col gap-2 pt-2">
        <Bouton onClick={onRecommencer}>Refaire la descente du jour</Bouton>
        <Bouton variante="discret" onClick={onAccueil}>
          Retour
        </Bouton>
        <p className="text-[11px] leading-snug text-os-terne">
          La run du jour ne change pas : mêmes âmes, mêmes nœuds, mêmes ennemis.
          Demain, une autre.
        </p>
      </div>
    </div>
  );
}
