"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { EvenementCombat, JournalCombat } from "@/engine";
import { Bouton, Chiffre } from "./ui";

const REQUETE_MOUVEMENT = "(prefers-reduced-motion: reduce)";

function souscrireMouvement(rappel: () => void): () => void {
  const requete = window.matchMedia(REQUETE_MOUVEMENT);
  requete.addEventListener("change", rappel);
  return () => requete.removeEventListener("change", rappel);
}

/** `prefers-reduced-motion` : le journal s'affiche alors d'un bloc. */
function useMouvementReduit(): boolean {
  return useSyncExternalStore(
    souscrireMouvement,
    () => window.matchMedia(REQUETE_MOUVEMENT).matches,
    () => false,
  );
}

function uidConcerne(evenement: EvenementCombat): string | null {
  switch (evenement.type) {
    case "attaque":
      return evenement.source;
    case "soin":
      return evenement.source;
    case "mort":
      return evenement.cible;
    case "passive":
      return evenement.source;
    default:
      return null;
  }
}

function Ligne({
  evenement,
  cote,
}: {
  evenement: EvenementCombat;
  cote: "joueur" | "ennemi" | null;
}) {
  if (evenement.type === "fin_tour") return null;

  if (evenement.type === "debut_tour") {
    return (
      <li className="ligne-journal flex items-center gap-2 pt-3 pb-1">
        <span className="h-px flex-1 bg-rouille/40" aria-hidden />
        <Chiffre className="text-[10px] uppercase tracking-[0.2em] text-os-terne">
          {evenement.texte}
        </Chiffre>
        <span className="h-px flex-1 bg-rouille/40" aria-hidden />
      </li>
    );
  }

  if (evenement.type === "debut_combat" || evenement.type === "fin_combat") {
    const victoire = evenement.type === "fin_combat" && evenement.victoire;
    const defaite = evenement.type === "fin_combat" && !evenement.victoire;
    return (
      <li
        className={`ligne-journal py-2 text-center font-titre text-sm ${
          victoire ? "text-cire" : defaite ? "text-sang-clair" : "text-os-terne"
        }`}
      >
        {evenement.texte}
      </li>
    );
  }

  const bordure =
    cote === "joueur"
      ? "border-l-cire/60"
      : cote === "ennemi"
        ? "border-l-rouille"
        : "border-l-transparent";

  const discret = evenement.type === "passive" || evenement.type === "mort";

  return (
    <li
      className={`ligne-journal flex items-baseline gap-2 border-l-2 py-[3px] pl-2.5 ${bordure}`}
    >
      <span
        className={`min-w-0 flex-1 text-[13px] leading-snug ${
          discret ? "text-os-terne italic" : "text-os"
        }`}
      >
        {evenement.texte}
      </span>
      {evenement.type === "attaque" && (
        <Chiffre className="shrink-0 text-[13px] text-sang-clair">
          −{evenement.degats}
        </Chiffre>
      )}
      {evenement.type === "soin" && (
        <Chiffre className="shrink-0 text-[13px] text-cire">
          +{evenement.montant}
        </Chiffre>
      )}
    </li>
  );
}

/**
 * Rejoue le journal produit par le moteur, ligne à ligne.
 * Aucun calcul ici : le combat est déjà entièrement résolu.
 */
export default function Journal({
  journal,
  uidsAllies,
  onContinuer,
}: {
  journal: JournalCombat;
  uidsAllies: ReadonlySet<string>;
  onContinuer: () => void;
}) {
  const reduit = useMouvementReduit();
  const total = journal.evenements.length;
  const [visibles, setVisibles] = useState(0);
  const boite = useRef<HTMLDivElement>(null);

  // Nouveau combat : on repart de zéro. Ajustement pendant le rendu plutôt que
  // dans un effet, pour éviter une passe de rendu supplémentaire.
  const [journalAffiche, setJournalAffiche] = useState(journal);
  if (journalAffiche !== journal) {
    setJournalAffiche(journal);
    setVisibles(0);
  }

  // Mouvement réduit : tout s'affiche d'un bloc, sans minuterie.
  const affiches = reduit ? total : visibles;

  useEffect(() => {
    if (reduit) return;
    const delai = Math.max(70, Math.min(180, 4000 / Math.max(1, total)));
    const minuterie = setInterval(() => {
      setVisibles((v) => {
        if (v >= total) {
          clearInterval(minuterie);
          return v;
        }
        return v + 1;
      });
    }, delai);
    return () => clearInterval(minuterie);
  }, [journal, total, reduit]);

  useEffect(() => {
    if (reduit) return;
    const element = boite.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [affiches, reduit]);

  const fini = affiches >= total;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={boite}
        className="min-h-0 flex-1 overflow-y-auto rounded-sm border border-rouille/40 bg-cendre/40 px-3 py-2"
        aria-live="polite"
        aria-atomic="false"
      >
        <ol>
          {journal.evenements.slice(0, affiches).map((evenement, index) => {
            const uid = uidConcerne(evenement);
            const cote = uid === null ? null : uidsAllies.has(uid) ? "joueur" : "ennemi";
            return <Ligne key={index} evenement={evenement} cote={cote} />;
          })}
        </ol>
      </div>

      <div className="mt-3 flex gap-2">
        {!fini && (
          <Bouton variante="secondaire" onClick={() => setVisibles(total)} className="flex-1">
            Passer
          </Bouton>
        )}
        <Bouton onClick={onContinuer} disabled={!fini} className="flex-1">
          {journal.victoire ? "Continuer la descente" : "Voir le bilan"}
        </Bouton>
      </div>
    </div>
  );
}
