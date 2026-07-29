'use client';

import Link from 'next/link';
import type { Character } from '@/types/game';
import { SOUL_CORE_CAPACITY } from '@/engine/effects';
import { SaveControls } from './SaveControls';

const MEMORY_TIERS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

// Faits marquants : flags posés en jouant -> ligne de bilan.
// Ajouter un fait = ajouter une entrée ici.
const DEEDS: { flag: string; label: string }[] = [
  { flag: 'killed_scavenger', label: 'Tu as tué le Scavenger du rivage.' },
  { flag: 'scavenger_wounded', label: 'Tu as blessé le Scavenger et il t’a fui.' },
  { flag: 'knows_scavenger_weakness', label: 'Tu as percé les habitudes du Scavenger.' },
  { flag: 'understood_heartbeat', label: 'Tu as compris ce qui bat sous le rivage.' },
  { flag: 'named_by_dark', label: 'L’obscurité de la roche creuse a prononcé ton nom.' },
  { flag: 'saw_broken_tower', label: 'Tu as atteint la tour brisée des dunes.' },
  { flag: 'understood_fresco', label: 'Tu as déchiffré la fresque : l’arche est un passage.' },
  { flag: 'saw_the_sleeper_below', label: 'Du haut de la tour, tu as vu ce qui dort sous la mer.' },
  { flag: 'marked_by_reflection', label: 'L’autre ciel t’a marqué la paume.' },
  { flag: 'mapped_the_pools', label: 'Tu as cartographié les flaques et situé la sortie.' },
  { flag: 'read_gate_word', label: 'Tu as lu le mot gravé dans l’arche : « Éveille-toi ».' },
  { flag: 'answered_truth', label: 'Tu as répondu la vérité à la voix.' },
  { flag: 'lied_to_voice', label: 'Tu as menti à la voix — et elle l’a laissé passer.' },
  { flag: 'kept_silence', label: 'Tu as opposé ton silence à celui de la voix.' },
  { flag: 'aspect_answered', label: 'Tu as laissé ton Aspect répondre à ta place.' },
  { flag: 'night_experiment', label: 'Tu as passé ta première nuit d’Éveillé à t’exercer.' },
  { flag: 'kept_journal', label: 'Tu as consigné le Rivage par écrit, avant l’oubli.' },
];

export function NightmareSummary({
  character,
  onRestart,
}: {
  character: Character;
  onRestart: () => void;
}) {
  const deeds = DEEDS.filter((d) => character.flags[d.flag]);
  const awakened = Boolean(character.flags.awakened);

  return (
    <section className="flex flex-col gap-5">
      <header>
        <p className="text-xs uppercase tracking-[0.25em] text-muted">
          Fin du Cauchemar
        </p>
        <h2 className="mt-1 text-2xl font-semibold text-foreground">
          Le Rivage Oublié — bilan
        </h2>
      </header>

      <dl className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-surface px-3 py-2">
          <dt className="text-[0.7rem] uppercase tracking-wide text-muted">
            Nom courant
          </dt>
          <dd className="text-lg font-semibold text-foreground">
            {character.commonTitle}
          </dd>
        </div>
        <div className="rounded-lg bg-surface px-3 py-2">
          <dt className="text-[0.7rem] uppercase tracking-wide text-muted">
            Rang d&apos;âme
          </dt>
          <dd className="text-lg font-semibold text-foreground">
            {character.soulRank}
          </dd>
        </div>
        <div className="rounded-lg bg-surface px-3 py-2">
          <dt className="text-[0.7rem] uppercase tracking-wide text-muted">
            Fragments gagnés
          </dt>
          <dd className="text-lg font-semibold text-foreground">
            {character.fragments}
          </dd>
        </div>
        <div className="rounded-lg bg-surface px-3 py-2">
          <dt className="text-[0.7rem] uppercase tracking-wide text-muted">
            Saturation du noyau
          </dt>
          <dd className="text-lg font-semibold text-foreground">
            {character.soulCoreSaturation}/{SOUL_CORE_CAPACITY}
          </dd>
        </div>
      </dl>

      {awakened && (
        <div className="rounded-lg border border-accent-deep px-4 py-3">
          <p className="text-xs uppercase tracking-[0.25em] text-muted">
            Ton Éveil
          </p>
          <p className="mt-2 text-foreground">
            Aspect : <span className="font-semibold text-accent">{character.aspect.name}</span>
            <span className="ml-2 text-sm text-muted">
              (potentiel : {character.aspect.rankPotential})
            </span>
          </p>
          <p className="mt-1 text-sm italic text-muted">{character.aspect.descriptor}</p>
          <p className="mt-3 text-foreground">
            Flaw : <span className="font-semibold text-danger">{character.flaw.name}</span>
            <span className="ml-2 text-sm text-muted">
              (sévérité {character.flaw.severity})
            </span>
          </p>
          <p className="mt-1 text-sm text-muted">{character.flaw.description}</p>
          <p className="mt-2 text-sm text-muted">
            Maîtrise de l&apos;Aspect : {character.aspectMastery}/100
          </p>
        </div>
      )}

      {character.aspect.unlockedAbilities.length > 0 && (
        <div>
          <h3 className="text-xs uppercase tracking-[0.25em] text-muted">
            Aspect Abilities révélées
          </h3>
          <ul className="mt-2 flex flex-col gap-1 text-foreground">
            {character.aspect.unlockedAbilities.map((ability) => (
              <li key={ability}>✦ {ability}</li>
            ))}
          </ul>
        </div>
      )}

      {character.memories.length > 0 && (
        <div>
          <h3 className="text-xs uppercase tracking-[0.25em] text-muted">Memories</h3>
          <ul className="mt-2 flex flex-col gap-1 text-foreground">
            {character.memories.map((memory) => (
              <li key={memory.id}>
                ◆ {memory.name}{' '}
                <span className="text-muted">
                  ({memory.type} · Tier {MEMORY_TIERS[memory.tier - 1] ?? memory.tier})
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {deeds.length > 0 && (
        <div>
          <h3 className="text-xs uppercase tracking-[0.25em] text-muted">
            Faits marquants
          </h3>
          <ul className="mt-2 flex flex-col gap-1 text-sm text-muted">
            {deeds.map((deed) => (
              <li key={deed.flag}>— {deed.label}</li>
            ))}
          </ul>
        </div>
      )}

      <SaveControls />

      <div className="flex flex-col gap-3">
        <button
          onClick={onRestart}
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
    </section>
  );
}
