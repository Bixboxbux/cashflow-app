'use client';

import type { Character } from '@/types/game';
import { SOUL_CORE_CAPACITY } from '@/engine/effects';

const STAT_LABELS: Record<string, string> = {
  vigor: 'Vigueur',
  finesse: 'Finesse',
  wits: 'Ruse',
  resolve: 'Volonté',
};

export function Hud({ character }: { character: Character }) {
  const saturationPct = (character.soulCoreSaturation / SOUL_CORE_CAPACITY) * 100;

  return (
    <section
      aria-label="État du personnage"
      className="w-full rounded-lg bg-surface px-4 py-3 text-sm"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <span className="font-semibold text-foreground">{character.name}</span>
        <span className="text-muted">
          {/* Deux colonnes DISTINCTES : nom courant + rang d'âme (§5) */}
          <span aria-label="Nom courant">{character.commonTitle}</span>
          <span aria-hidden="true"> · </span>
          <span aria-label="Rang d'âme">Âme : {character.soulRank}</span>
          {character.className && <span> · Classe : {character.className}</span>}
        </span>
      </div>

      <dl className="mt-2 grid grid-cols-4 gap-2 text-center">
        {(Object.keys(STAT_LABELS) as (keyof typeof character.stats)[]).map((key) => (
          <div key={key} className="rounded bg-surface-raised px-1 py-1.5">
            <dt className="text-[0.7rem] uppercase tracking-wide text-muted">
              {STAT_LABELS[key]}
            </dt>
            <dd className="font-semibold text-foreground">{character.stats[key]}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-2">
        <div className="flex justify-between text-[0.7rem] uppercase tracking-wide text-muted">
          <span>Saturation du noyau</span>
          <span>
            {character.soulCoreSaturation}/{SOUL_CORE_CAPACITY}
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={character.soulCoreSaturation}
          aria-valuemin={0}
          aria-valuemax={SOUL_CORE_CAPACITY}
          aria-label="Saturation du noyau d'âme"
          className="mt-1 h-2 w-full overflow-hidden rounded-full bg-surface-raised"
        >
          <div
            className="h-full rounded-full bg-accent transition-[width]"
            style={{ width: `${saturationPct}%` }}
          />
        </div>
      </div>

      <p className="mt-2 text-[0.8rem] text-muted">
        Aspect : <span className="text-accent">{character.aspect.name}</span>
        <span aria-hidden="true"> · </span>
        Flaw : <span className="text-danger">{character.flaw.name}</span>
      </p>
    </section>
  );
}
