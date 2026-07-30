"use client";

import type { ReactNode } from "react";

export function Bouton({
  children,
  onClick,
  variante = "principal",
  disabled,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  variante?: "principal" | "secondaire" | "discret";
  disabled?: boolean;
  className?: string;
}) {
  const styles = {
    principal:
      "bg-cire text-suie border-cire hover:bg-os disabled:bg-cendre-clair disabled:text-os-terne disabled:border-cendre-clair",
    secondaire:
      "bg-transparent text-os border-rouille hover:border-cire hover:text-cire disabled:text-os-terne disabled:border-cendre-clair",
    discret:
      "bg-transparent text-os-terne border-transparent hover:text-os disabled:text-cendre-clair",
  }[variante];

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`min-h-11 rounded-sm border px-4 py-2 text-sm font-medium tracking-wide transition-colors disabled:cursor-not-allowed ${styles} ${className}`}
    >
      {children}
    </button>
  );
}

/** Panneau de cendre, séparé du fond par une bordure de rouille. */
export function Cadre({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-sm border border-rouille/50 bg-cendre/60 ${className}`}>
      {children}
    </div>
  );
}

/** Titre de section : un filet de rouille et une étiquette discrète. */
export function Enseigne({ children }: { children: ReactNode }) {
  return (
    <div className="mb-3 flex items-center gap-3">
      <h2 className="text-lg text-os">{children}</h2>
      <span className="h-px flex-1 bg-rouille/50" aria-hidden />
    </div>
  );
}

export function BarreVie({ pv, pvMax }: { pv: number; pvMax: number }) {
  const ratio = pvMax > 0 ? Math.max(0, Math.min(1, pv / pvMax)) : 0;
  const critique = ratio <= 0.34;
  return (
    <div
      className="h-1.5 w-full overflow-hidden rounded-full bg-suie"
      role="img"
      aria-label={`${pv} points de vie sur ${pvMax}`}
    >
      <div
        className={`h-full transition-[width] duration-300 ${
          pv <= 0 ? "bg-cendre-clair" : critique ? "bg-sang-clair" : "bg-os"
        }`}
        style={{ width: `${ratio * 100}%` }}
      />
    </div>
  );
}

/** Les nombres passent toujours par ici : ils doivent s'aligner en colonne. */
export function Chiffre({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={`font-mono tabular-nums ${className}`}>{children}</span>
  );
}

export function Statistique({ label, valeur }: { label: string; valeur: ReactNode }) {
  return (
    <div className="flex flex-col">
      <span className="text-[10px] uppercase tracking-[0.15em] text-os-terne">
        {label}
      </span>
      <Chiffre className="text-base text-os">{valeur}</Chiffre>
    </div>
  );
}
