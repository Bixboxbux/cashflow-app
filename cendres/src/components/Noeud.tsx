"use client";

import { useState } from "react";
import {
  ame,
  benediction,
  statsEffectives,
  tailleEquipeMax,
  type Action,
  type BenedictionId,
  type EtatRun,
  type PassiveId,
} from "@/engine";
import CarteAme from "./CarteAme";
import { Bouton, Cadre, Chiffre, Enseigne } from "./ui";

function Option({
  titre,
  texte,
  onClick,
  selectionnee,
}: {
  titre: string;
  texte: string;
  onClick: () => void;
  selectionnee?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selectionnee}
      className={`w-full rounded-sm border p-4 text-left transition-colors ${
        selectionnee
          ? "border-cire bg-cendre"
          : "border-rouille/50 bg-cendre/60 hover:border-cire/70"
      }`}
    >
      <span className="font-titre text-base text-os">{titre}</span>
      <p className="mt-1 text-[13px] leading-snug text-os-terne">{texte}</p>
    </button>
  );
}

/** Les paliers sans combat : carrefour, autel, marchand, recrutement. */
export default function Noeud({
  etat,
  onAction,
}: {
  etat: EtatRun;
  onAction: (action: Action) => void;
}) {
  const sousPhase = etat.sousPhase;
  const [renvoyee, setRenvoyee] = useState<string | null>(null);
  const [recrutee, setRecrutee] = useState<PassiveId | null>(null);

  if (!sousPhase) return null;

  if (sousPhase.genre === "choix_noeud") {
    return (
      <div className="flex flex-col gap-4">
        <div>
          <Enseigne>Un carrefour</Enseigne>
          <p className="text-[13px] leading-snug text-os-terne">
            Deux chemins s&apos;ouvrent dans la suie. Un seul se prend.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Option
            titre="L&apos;Autel"
            texte="Une bénédiction permanente, choisie entre deux."
            onClick={() => onAction({ type: "noeud", choix: "autel" })}
          />
          <Option
            titre="Le Marchand"
            texte="Soigner l'équipe, ou échanger une âme contre une autre."
            onClick={() => onAction({ type: "noeud", choix: "marchand" })}
          />
        </div>
      </div>
    );
  }

  if (sousPhase.genre === "autel") {
    return (
      <div className="flex flex-col gap-4">
        <div>
          <Enseigne>L&apos;Autel</Enseigne>
          <p className="text-[13px] leading-snug text-os-terne">
            Ce que vous prenez ici vous suit jusqu&apos;au bout.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          {sousPhase.offres.map((id: BenedictionId) => {
            const b = benediction(id);
            return (
              <Option
                key={id}
                titre={b.nom}
                texte={b.texte}
                onClick={() => onAction({ type: "benediction", id })}
              />
            );
          })}
        </div>
      </div>
    );
  }

  if (sousPhase.genre === "marchand") {
    return (
      <div className="flex flex-col gap-4">
        <div>
          <Enseigne>Le Marchand</Enseigne>
          <p className="text-[13px] leading-snug text-os-terne">
            Il ne vend rien. Il échange.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Option
            titre="Le baume"
            texte="Rend 40 % des PV max à toute l'équipe."
            onClick={() => onAction({ type: "marchand", option: "soin" })}
          />
          <Option
            titre="La relève"
            texte="Renvoyer une âme de l'équipe pour en prendre une autre parmi deux."
            onClick={() => onAction({ type: "marchand", option: "echange" })}
          />
        </div>
      </div>
    );
  }

  if (sousPhase.genre === "marchand_echange") {
    const pret = renvoyee !== null && recrutee !== null;
    return (
      <div className="flex flex-col gap-4">
        <div>
          <Enseigne>La relève</Enseigne>
          <p className="text-[13px] leading-snug text-os-terne">
            Qui reste en arrière, et qui prend sa place.
          </p>
        </div>

        <section>
          <h3 className="mb-2 text-[11px] uppercase tracking-[0.18em] text-os-terne">
            Renvoyer
          </h3>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {etat.equipe.map((membre) => (
              <CarteAme
                key={membre.uid}
                defId={membre.defId}
                pv={membre.pv}
                stats={statsEffectives(membre.defId, etat.benedictions)}
                selectionnee={renvoyee === membre.uid}
                onClick={() => setRenvoyee(membre.uid)}
                compacte
              />
            ))}
          </div>
        </section>

        <section>
          <h3 className="mb-2 text-[11px] uppercase tracking-[0.18em] text-os-terne">
            Recruter
          </h3>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {sousPhase.offres.map((id: PassiveId) => (
              <CarteAme
                key={id}
                defId={id}
                stats={statsEffectives(id, etat.benedictions)}
                selectionnee={recrutee === id}
                onClick={() => setRecrutee(id)}
              />
            ))}
          </div>
        </section>

        <Bouton
          disabled={!pret}
          onClick={() =>
            pret && onAction({ type: "echange", renvoyee: renvoyee!, recrutee: recrutee! })
          }
        >
          {pret
            ? `Échanger ${ame(etat.equipe.find((m) => m.uid === renvoyee)!.defId).court} contre ${ame(recrutee!).court}`
            : "Choisir une âme de chaque côté"}
        </Bouton>
      </div>
    );
  }

  // Recrutement
  const complete = etat.equipe.length >= tailleEquipeMax(etat.benedictions);
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Enseigne>Le recrutement</Enseigne>
        <p className="text-[13px] leading-snug text-os-terne">
          {complete ? (
            <>
              L&apos;équipe est au complet —{" "}
              <Chiffre className="text-os">{etat.equipe.length}</Chiffre> âmes. Personne
              ne peut suivre.
            </>
          ) : (
            "Une âme peut se joindre à la descente. Ou aucune."
          )}
        </p>
      </div>

      {!complete && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {sousPhase.offres.map((id: PassiveId) => (
            <CarteAme
              key={id}
              defId={id}
              stats={statsEffectives(id, etat.benedictions)}
              selectionnee={recrutee === id}
              onClick={() => setRecrutee(id)}
            />
          ))}
        </div>
      )}

      <Cadre className="p-3">
        <h3 className="mb-2 text-[11px] uppercase tracking-[0.18em] text-os-terne">
          Équipe actuelle
        </h3>
        <ul className="flex flex-col gap-1">
          {etat.equipe.map((membre) => {
            const stats = statsEffectives(membre.defId, etat.benedictions);
            return (
              <li key={membre.uid} className="flex justify-between text-[12px]">
                <span className="text-os">{ame(membre.defId).nom}</span>
                <Chiffre className="text-os-terne">
                  {membre.pv}/{stats.pvMax}
                </Chiffre>
              </li>
            );
          })}
        </ul>
      </Cadre>

      <div className="flex gap-2">
        <Bouton
          variante="secondaire"
          className="flex-1"
          onClick={() => onAction({ type: "recruter", choix: null })}
        >
          Passer
        </Bouton>
        {!complete && (
          <Bouton
            className="flex-1"
            disabled={recrutee === null}
            onClick={() => recrutee && onAction({ type: "recruter", choix: recrutee })}
          >
            Recruter
          </Bouton>
        )}
      </div>
    </div>
  );
}
