"use client";

import { ame, type PassiveId, type Stats } from "@/engine";
import { BarreVie, Chiffre } from "./ui";

/**
 * Fiche d'une âme. Ne calcule rien : les stats effectives lui sont fournies.
 */
export default function CarteAme({
  defId,
  stats,
  pv,
  selectionnee,
  onClick,
  compacte = false,
}: {
  defId: PassiveId;
  stats: Stats;
  /** Absent = âme neuve, affichée à pleine vie. */
  pv?: number;
  selectionnee?: boolean;
  onClick?: () => void;
  compacte?: boolean;
}) {
  const base = ame(defId);
  const vie = pv ?? stats.pvMax;
  const interactive = !!onClick;

  const contenu = (
    <>
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-titre text-[15px] leading-tight text-os">{base.nom}</span>
        <span className="shrink-0 text-[10px] uppercase tracking-[0.12em] text-os-terne">
          {base.portee}
        </span>
      </div>

      <div className="mt-2">
        <BarreVie pv={vie} pvMax={stats.pvMax} />
      </div>

      <div className="mt-2 flex gap-3 text-[11px] text-os-terne">
        <span>
          PV <Chiffre className="text-os">{vie}</Chiffre>
          <span className="text-cendre-clair">/{stats.pvMax}</span>
        </span>
        <span>
          ATK <Chiffre className="text-os">{stats.atk}</Chiffre>
        </span>
        <span>
          VIT <Chiffre className="text-os">{stats.vit}</Chiffre>
        </span>
      </div>

      {!compacte && (
        <p className="mt-2 text-[11px] leading-snug text-os-terne">{base.texte}</p>
      )}
    </>
  );

  const classes = `w-full rounded-sm border p-3 text-left transition-colors ${
    selectionnee
      ? "border-cire bg-cendre"
      : "border-rouille/50 bg-cendre/60" + (interactive ? " hover:border-cire/70" : "")
  }`;

  if (!interactive) return <div className={classes}>{contenu}</div>;

  return (
    <button type="button" onClick={onClick} aria-pressed={selectionnee} className={classes}>
      {contenu}
    </button>
  );
}
