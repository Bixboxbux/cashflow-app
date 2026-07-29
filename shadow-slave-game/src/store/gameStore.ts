import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Character, Choice, Effect, Memory } from '@/types/game';
import { resolveChoice, type Resolution } from '@/engine/resolve';
import { applyEffect, computeFragmentsGained } from '@/engine/effects';
import { applyAwakening } from '@/engine/awakening';
import { grantNightmareLoot } from '@/engine/loot';
import { createDefaultCharacter, createCharacter } from '@/content/character';
import { START_SCENE_ID } from '@/content/scenes';

/** Résolution enrichie côté store pour le feedback UI. */
export type GameResolution = Resolution & {
  /** Effets réellement appliqués (après garde anti-farm). */
  appliedEffects?: Effect;
  /** Fragments réellement gagnés (0 si rang de créature insuffisant). */
  fragmentsGained?: number;
  /** true si un killCreature n'a rien rapporté (rang trop faible). */
  killBelowRank?: boolean;
  /** Ability révélée par un palier de rang pendant ce choix. */
  newAbility?: string;
  /** Changement de rang d'âme pendant ce choix (hors Éveil). */
  rankChanged?: { from: string; to: string };
  awakening?: {
    aspectName: string;
    aspectDescriptor: string;
    ability?: string;
    flawName: string;
    flawDescription: string;
    memories: Memory[];
  };
};

/** Garde anti-farm : un même choix ne donne ses GAINS (stats positives,
 *  maîtrise d'Aspect) qu'une seule fois par partie. Les pertes, elles,
 *  s'appliquent toujours — refaire une boucle est un risque, pas une rente. */
function stripRepeatedGains(
  effect: Effect | undefined,
  choiceId: string,
  character: Character,
): { effect: Effect | undefined; hadGains: boolean } {
  if (!effect) return { effect, hadGains: false };
  const statGains =
    effect.stat && Object.values(effect.stat).some((v) => (v ?? 0) > 0);
  const masteryGain = (effect.aspectMastery ?? 0) > 0;
  if (!statGains && !masteryGain) return { effect, hadGains: false };

  const alreadyGained = Boolean(character.flags[`_gained_${choiceId}`]);
  if (!alreadyGained) return { effect, hadGains: true };

  const stripped: Effect = { ...effect };
  if (stripped.stat) {
    stripped.stat = Object.fromEntries(
      Object.entries(stripped.stat).filter(([, v]) => (v ?? 0) < 0),
    );
  }
  if ((stripped.aspectMastery ?? 0) > 0) delete stripped.aspectMastery;
  return { effect: stripped, hadGains: false };
}

interface GameState {
  started: boolean;
  character: Character;
  currentSceneId: string;
  /** Feedback du dernier choix (transitoire, non persisté). */
  lastResolution: GameResolution | null;
  startGame: (name: string, originId: string) => void;
  chooseChoice: (choice: Choice) => void;
  dismissResolution: () => void;
  resetGame: () => void;
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      started: false,
      character: createDefaultCharacter(),
      currentSceneId: START_SCENE_ID,
      lastResolution: null,

      startGame: (name, originId) =>
        set({
          started: true,
          character: createCharacter(name, originId),
          currentSceneId: START_SCENE_ID,
          lastResolution: null,
        }),

      chooseChoice: (choice) => {
        const before = get().character;
        const resolution: GameResolution = resolveChoice(choice, before);

        const { effect: effectiveEffects, hadGains } = stripRepeatedGains(
          resolution.outcome.effects,
          choice.id,
          before,
        );
        resolution.appliedEffects = effectiveEffects;
        resolution.fragmentsGained = computeFragmentsGained(effectiveEffects, before);
        resolution.killBelowRank =
          Boolean(effectiveEffects?.killCreature) &&
          computeFragmentsGained(
            { killCreature: effectiveEffects!.killCreature },
            before,
          ) === 0;

        const abilitiesBefore = before.aspect.unlockedAbilities.length;
        let character = applyEffect(effectiveEffects, before);
        if (hadGains) {
          character = {
            ...character,
            flags: { ...character.flags, [`_gained_${choice.id}`]: true },
          };
        }

        if (effectiveEffects?.awaken && !character.flags.awakened) {
          const awakened = applyAwakening(character);
          const loot = grantNightmareLoot(awakened.character);
          character = loot.character;
          resolution.awakening = {
            aspectName: awakened.result.aspect.name,
            aspectDescriptor: awakened.result.aspect.descriptor,
            ability: character.aspect.unlockedAbilities[0],
            flawName: awakened.result.flaw.name,
            flawDescription: awakened.result.flaw.description,
            memories: loot.granted,
          };
        } else {
          if (character.aspect.unlockedAbilities.length > abilitiesBefore) {
            resolution.newAbility =
              character.aspect.unlockedAbilities[
                character.aspect.unlockedAbilities.length - 1
              ];
          }
          if (character.soulRank !== before.soulRank) {
            resolution.rankChanged = { from: before.soulRank, to: character.soulRank };
          }
        }

        set({
          character,
          currentSceneId: resolution.outcome.goto ?? get().currentSceneId,
          lastResolution: resolution,
        });
      },

      dismissResolution: () => set({ lastResolution: null }),

      resetGame: () =>
        set({
          started: false,
          character: createDefaultCharacter(),
          currentSceneId: START_SCENE_ID,
          lastResolution: null,
        }),
    }),
    {
      name: 'nightmare-awakening-save',
      version: 3,
      // Ne persister que l'état de partie, jamais l'état d'UI transitoire.
      partialize: (state) => ({
        started: state.started,
        character: state.character,
        currentSceneId: state.currentSceneId,
      }),
      migrate: (persisted, version) => {
        // v1 (Phase 1) : personnage provisoire sans création — on repart à zéro.
        if (version < 2) {
          return {
            started: false,
            character: createDefaultCharacter(),
            currentSceneId: START_SCENE_ID,
          };
        }
        const state = persisted as Pick<GameState, 'started' | 'character' | 'currentSceneId'>;
        // v2 -> v3 : ajout de la jauge de maîtrise de l'Aspect.
        if (version < 3 && state.character) {
          state.character = { ...state.character, aspectMastery: state.character.aspectMastery ?? 0 };
        }
        return state;
      },
    },
  ),
);
