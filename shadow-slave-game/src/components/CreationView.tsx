'use client';

import { useState } from 'react';
import { ORIGINS } from '@/content/character';
import { useGameStore } from '@/store/gameStore';

const STAT_LABELS: Record<string, string> = {
  vigor: 'Vigueur',
  finesse: 'Finesse',
  wits: 'Ruse',
  resolve: 'Volonté',
};

export function CreationView() {
  const startGame = useGameStore((s) => s.startGame);
  const [name, setName] = useState('');
  const [originId, setOriginId] = useState(ORIGINS[0].id);

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-4 py-8">
      <header>
        <p className="text-xs uppercase tracking-[0.25em] text-muted">
          Avant le Premier Cauchemar
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-foreground">
          Qui es-tu, quand le monde s&apos;endort ?
        </h1>
      </header>

      <p className="prose-scene text-muted">
        Ton Aspect et ta Flaw ne sont pas à choisir : le Cauchemar te les
        révélera à l&apos;Éveil, comme à tous les autres. Tout ce qui
        t&apos;appartient encore, c&apos;est ton nom — et ce que tu étais avant.
      </p>

      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium text-foreground">Ton nom</span>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={24}
          placeholder="Sans-Nom"
          className="min-h-[44px] rounded-lg border border-accent-deep bg-surface px-4 py-3 text-foreground placeholder:text-muted/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        />
      </label>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-sm font-medium text-foreground">
          Ce que tu étais avant
        </legend>
        {ORIGINS.map((origin) => {
          const selected = origin.id === originId;
          const bonusText = Object.entries(origin.bonus)
            .map(([k, v]) => `+${v} ${STAT_LABELS[k]}`)
            .join(' · ');
          return (
            <button
              type="button"
              key={origin.id}
              onClick={() => setOriginId(origin.id)}
              aria-pressed={selected}
              className={`min-h-[44px] rounded-lg border px-4 py-3 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                selected
                  ? 'border-accent bg-surface-raised'
                  : 'border-accent-deep bg-surface hover:bg-surface-raised'
              }`}
            >
              <span className="flex items-baseline justify-between gap-2">
                <span className="font-medium text-foreground">{origin.name}</span>
                <span className="shrink-0 text-xs text-accent">{bonusText}</span>
              </span>
              <span className="mt-1 block text-sm text-muted">{origin.blurb}</span>
            </button>
          );
        })}
      </fieldset>

      <button
        onClick={() => startGame(name, originId)}
        className="min-h-[44px] w-full rounded-lg bg-accent-deep px-6 py-4 text-lg font-medium text-foreground transition-colors hover:bg-accent-deep/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
      >
        S&apos;endormir
      </button>
    </main>
  );
}
