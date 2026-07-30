"use client";

import { libelleDate } from "@/lib/jour";
import { Bouton, Cadre, Chiffre } from "./ui";

export default function Accueil({
  seed,
  cendres,
  record,
  reprise,
  onDescendre,
}: {
  seed: string;
  cendres: number;
  record: number;
  /** Une run du jour est déjà entamée. */
  reprise: boolean;
  onDescendre: () => void;
}) {
  return (
    <div className="flex min-h-dvh flex-col justify-center gap-9 py-12">
      <header>
        <h1 className="font-titre text-5xl leading-none tracking-tight text-os">
          CENDRES
        </h1>
        <p className="mt-3 max-w-xs text-[13px] leading-snug text-os-terne">
          Une descente par jour. La même pour tout le monde, partout, jusqu&apos;à
          minuit.
        </p>
      </header>

      <section>
        <Cadre className="p-4">
          <p className="text-[10px] uppercase tracking-[0.22em] text-cire">
            Run du jour
          </p>
          <p className="mt-1 font-titre text-2xl text-os">{libelleDate(seed)}</p>
          <p className="mt-1 text-[11px] text-os-terne">
            seed <Chiffre className="text-os-terne">{seed}</Chiffre>
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-rouille/40 pt-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.15em] text-os-terne">
                Cendres
              </p>
              <Chiffre className="text-xl text-cire">{cendres}</Chiffre>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.15em] text-os-terne">
                Meilleur palier
              </p>
              <Chiffre className="text-xl text-os">
                {record > 0 ? `${record}/12` : "—"}
              </Chiffre>
            </div>
          </div>
        </Cadre>
      </section>

      <footer>
        <Bouton onClick={onDescendre} className="w-full">
          {reprise ? "Reprendre la descente" : "Descendre"}
        </Bouton>
        <p className="mt-3 text-[11px] leading-snug text-os-terne">
          12 paliers. Les blessures ne se referment pas toutes seules.
        </p>
      </footer>
    </div>
  );
}
