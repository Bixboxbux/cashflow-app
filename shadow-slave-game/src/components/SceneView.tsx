'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Effect } from '@/types/game';
import type { Resolution } from '@/engine/resolve';
import { evaluateAll } from '@/engine/conditions';
import { getScene } from '@/content/scenes';
import { useGameStore, type GameResolution } from '@/store/gameStore';
import { Hud } from './Hud';
import { CreationView } from './CreationView';

const RESULT_LABELS: Record<Resolution['kind'], string> = {
  success: 'Réussite',
  partial: 'Réussite partielle',
  failure: 'Échec',
  direct: '',
};

const RESULT_STYLES: Record<Resolution['kind'], string> = {
  success: 'text-accent border-accent',
  partial: 'text-muted border-muted',
  failure: 'text-danger border-danger',
  direct: '',
};

const STAT_LABELS: Record<string, string> = {
  vigor: 'Vigueur',
  finesse: 'Finesse',
  wits: 'Ruse',
  resolve: 'Volonté',
};

function describeDeltas(resolution: GameResolution): string[] {
  const effects: Effect | undefined = resolution.appliedEffects ?? resolution.outcome.effects;
  const deltas: string[] = [];
  if (effects?.stat) {
    for (const [key, value] of Object.entries(effects.stat)) {
      if (value) deltas.push(`${value > 0 ? '+' : ''}${value} ${STAT_LABELS[key] ?? key}`);
    }
  }
  if ((resolution.fragmentsGained ?? 0) > 0) {
    deltas.push(`+${resolution.fragmentsGained} Fragments`);
  } else if (resolution.killBelowRank) {
    deltas.push('+0 Fragment — créature de rang inférieur au tien');
  }
  if (effects?.aspectMastery) deltas.push(`+${effects.aspectMastery} Maîtrise de l'Aspect`);
  if (effects?.addMemory) deltas.push(`Memory : ${effects.addMemory.name}`);
  if (effects?.unlockAbility) deltas.push(`Ability : ${effects.unlockAbility}`);
  if (resolution.rankChanged) {
    deltas.push(`Palier franchi — Âme : ${resolution.rankChanged.from} → ${resolution.rankChanged.to}`);
  }
  if (resolution.newAbility) deltas.push(`Ability révélée : ${resolution.newAbility}`);
  return deltas;
}

export function SceneView() {
  // Garde d'hydratation : le store persist lit localStorage côté client
  // uniquement, on ne rend rien tant que le composant n'est pas monté.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const started = useGameStore((s) => s.started);
  const character = useGameStore((s) => s.character);
  const currentSceneId = useGameStore((s) => s.currentSceneId);
  const lastResolution = useGameStore((s) => s.lastResolution);
  const chooseChoice = useGameStore((s) => s.chooseChoice);
  const dismissResolution = useGameStore((s) => s.dismissResolution);
  const resetGame = useGameStore((s) => s.resetGame);

  if (!mounted) {
    return (
      <main className="flex flex-1 items-center justify-center px-5 py-12">
        <p className="text-muted">Le Cauchemar se referme sur toi…</p>
      </main>
    );
  }

  if (!started) {
    return <CreationView />;
  }

  const scene = getScene(currentSceneId);
  if (!scene) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-5 py-12">
        <p className="text-danger">Scène introuvable : {currentSceneId}</p>
        <button
          onClick={resetGame}
          className="min-h-[44px] rounded-lg border border-accent-deep px-6 py-3 text-accent"
        >
          Recommencer
        </button>
      </main>
    );
  }

  const deltas = lastResolution ? describeDeltas(lastResolution) : [];

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 px-4 py-4 pb-10">
      <Hud character={character} />

      {lastResolution ? (
        /* Panneau de feedback : résultat du test + texte d'issue + deltas */
        <section aria-live="polite" className="flex flex-col gap-4">
          {lastResolution.kind !== 'direct' && (
            <p
              className={`inline-flex flex-wrap items-baseline gap-x-2 self-start rounded border px-3 py-1.5 text-sm font-medium ${RESULT_STYLES[lastResolution.kind]}`}
            >
              <span>{RESULT_LABELS[lastResolution.kind]}</span>
              <span className="font-normal text-muted">
                d20 : {lastResolution.roll} + {STAT_LABELS[lastResolution.statUsed!]}{' '}
                {lastResolution.statValue} = {lastResolution.total} (seuil{' '}
                {lastResolution.difficulty})
              </span>
            </p>
          )}
          <p className="prose-scene text-foreground">{lastResolution.outcome.text}</p>
          {lastResolution.awakening && (
            <div
              className="rounded-lg border border-accent bg-surface px-4 py-3"
              aria-label="Révélation de l'Éveil"
            >
              <p className="text-xs uppercase tracking-[0.25em] text-muted">
                L&apos;Éveil
              </p>
              <p className="mt-2 text-foreground">
                Ton don — Aspect :{' '}
                <span className="font-semibold text-accent">
                  {lastResolution.awakening.aspectName}
                </span>
              </p>
              <p className="mt-1 text-sm italic text-muted">
                {lastResolution.awakening.aspectDescriptor}
              </p>
              {lastResolution.awakening.ability && (
                <p className="mt-1 text-sm text-foreground">
                  ✦ {lastResolution.awakening.ability}
                </p>
              )}
              <p className="mt-3 text-foreground">
                Son prix — Flaw :{' '}
                <span className="font-semibold text-danger">
                  {lastResolution.awakening.flawName}
                </span>
              </p>
              <p className="mt-1 text-sm text-muted">
                {lastResolution.awakening.flawDescription}
              </p>
              {lastResolution.awakening.memories.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs uppercase tracking-[0.25em] text-muted">
                    Butin du Cauchemar
                  </p>
                  <ul className="mt-1 text-sm text-foreground">
                    {lastResolution.awakening.memories.map((memory) => (
                      <li key={memory.id}>◆ {memory.name}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
          {deltas.length > 0 && (
            <ul className="flex flex-wrap gap-2 text-sm" aria-label="Changements">
              {deltas.map((d) => (
                <li key={d} className="rounded bg-surface-raised px-2.5 py-1 text-muted">
                  {d}
                </li>
              ))}
            </ul>
          )}
          <button
            onClick={dismissResolution}
            autoFocus
            className="min-h-[44px] w-full rounded-lg bg-accent-deep px-6 py-3.5 text-lg font-medium text-foreground transition-colors hover:bg-accent-deep/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            Continuer
          </button>
        </section>
      ) : (
        <>
          <header>
            <p className="text-xs uppercase tracking-[0.25em] text-muted">
              {scene.nightmare}
            </p>
            {scene.title && (
              <h1 className="mt-1 text-2xl font-semibold text-foreground">
                {scene.title}
              </h1>
            )}
          </header>

          <div className="prose-scene flex flex-col gap-4 text-foreground">
            {scene.body.split('\n\n').map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>

          {scene.choices.length > 0 ? (
            <div className="mt-2 flex flex-col gap-3" role="group" aria-label="Choix">
              {scene.choices
                .filter((choice) => evaluateAll(choice.showConditions, character))
                .map((choice) => {
                  const enabled = evaluateAll(choice.enableConditions, character);
                  return (
                    <button
                      key={choice.id}
                      onClick={() => enabled && chooseChoice(choice)}
                      disabled={!enabled}
                      className="min-h-[44px] w-full rounded-lg border border-accent-deep px-4 py-3.5 text-left text-foreground transition-colors hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:border-surface-raised disabled:text-muted/60"
                    >
                      {choice.label}
                      {!enabled && (
                        <span className="mt-1 block text-xs text-muted/80">
                          (conditions non remplies)
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>
          ) : (
            /* Scène terminale : fin de démo / de chapitre */
            <div className="mt-2 flex flex-col gap-3">
              <button
                onClick={resetGame}
                className="min-h-[44px] w-full rounded-lg bg-accent-deep px-6 py-3.5 text-lg font-medium text-foreground transition-colors hover:bg-accent-deep/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              >
                Nouvelle partie — un autre Éveil t&apos;attend
              </button>
              <Link
                href="/"
                className="min-h-[44px] w-full rounded-lg border border-accent-deep px-6 py-3 text-center text-accent transition-colors hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              >
                Retour à l&apos;accueil
              </Link>
            </div>
          )}
        </>
      )}
    </main>
  );
}
