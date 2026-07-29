'use client';

import type { Character } from '@/types/game';
import { SOUL_CORE_CAPACITY } from '@/engine/effects';

const STAT_LABELS: Record<string, string> = {
  vigor: 'Vigueur',
  finesse: 'Finesse',
  wits: 'Ruse',
  resolve: 'Volonté',
};

const MEMORY_TIERS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

function Gauge({
  label,
  value,
  max,
  display,
}: {
  label: string;
  value: number;
  max: number;
  display: string;
}) {
  return (
    <div>
      <div className="flex justify-between text-[0.7rem] uppercase tracking-wide text-muted">
        <span>{label}</span>
        <span>{display}</span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label}
        className="mt-1 h-2 w-full overflow-hidden rounded-full bg-surface-raised"
      >
        <div
          className="h-full rounded-full bg-accent transition-[width]"
          style={{ width: `${(value / max) * 100}%` }}
        />
      </div>
    </div>
  );
}

export function Hud({ character }: { character: Character }) {
  const awakened = Boolean(character.flags.awakened);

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

      <div className="mt-2 flex flex-col gap-2">
        <Gauge
          label="Saturation du noyau"
          value={character.soulCoreSaturation}
          max={SOUL_CORE_CAPACITY}
          display={`${character.soulCoreSaturation}/${SOUL_CORE_CAPACITY}`}
        />
        {awakened && (
          <Gauge
            label="Maîtrise de l'Aspect"
            value={character.aspectMastery}
            max={100}
            display={`${character.aspectMastery}/100`}
          />
        )}
      </div>

      {awakened ? (
        <details className="mt-2 group">
          <summary className="cursor-pointer list-none text-[0.8rem] text-muted [&::-webkit-details-marker]:hidden">
            <span aria-hidden="true" className="mr-1 inline-block transition-transform group-open:rotate-90">
              ▸
            </span>
            Aspect : <span className="text-accent">{character.aspect.name}</span>
            <span aria-hidden="true"> · </span>
            Flaw : <span className="text-danger">{character.flaw.name}</span>
          </summary>
          <div className="mt-2 flex flex-col gap-2 rounded bg-surface-raised px-3 py-2 text-[0.8rem]">
            <p className="italic text-muted">{character.aspect.descriptor}</p>
            {character.aspect.unlockedAbilities.length > 0 && (
              <div>
                <p className="text-[0.7rem] uppercase tracking-wide text-muted">
                  Aspect Abilities
                </p>
                <ul className="mt-1 flex flex-col gap-1">
                  {character.aspect.unlockedAbilities.map((ability) => (
                    <li key={ability} className="text-foreground">
                      ✦ {ability}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="text-muted">
              <span className="text-danger">{character.flaw.name}</span> —{' '}
              {character.flaw.description}
            </p>
            {character.memories.length > 0 && (
              <div>
                <p className="text-[0.7rem] uppercase tracking-wide text-muted">
                  Memories
                </p>
                <ul className="mt-1 flex flex-col gap-1">
                  {character.memories.map((memory) => (
                    <li key={memory.id} className="text-foreground">
                      ◆ {memory.name}{' '}
                      <span className="text-muted">
                        ({memory.type} · Tier {MEMORY_TIERS[memory.tier - 1] ?? memory.tier})
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </details>
      ) : (
        <p className="mt-2 text-[0.8rem] text-muted">
          Aspect : <span className="text-accent">—</span>
          <span aria-hidden="true"> · </span>
          Flaw : <span className="text-danger">—</span>
          <span className="ml-1 italic">(l&apos;Éveil te les révélera)</span>
        </p>
      )}
    </section>
  );
}
