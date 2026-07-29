import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Character, Choice } from '@/types/game';
import { resolveChoice, type Resolution } from '@/engine/resolve';
import { applyEffect } from '@/engine/effects';
import { applyAwakening } from '@/engine/awakening';
import { createDefaultCharacter, createCharacter } from '@/content/character';
import { START_SCENE_ID } from '@/content/scenes';

/** Résolution enrichie côté store : si le choix a déclenché l'Éveil,
 *  on garde de quoi afficher la révélation Aspect/Flaw. */
export type GameResolution = Resolution & {
  awakening?: { aspectName: string; flawName: string; flawDescription: string };
};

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
        const resolution: GameResolution = resolveChoice(choice, get().character);
        let character = applyEffect(resolution.outcome.effects, get().character);

        if (resolution.outcome.effects?.awaken && !character.flags.awakened) {
          const awakened = applyAwakening(character);
          character = awakened.character;
          resolution.awakening = {
            aspectName: awakened.result.aspect.name,
            flawName: awakened.result.flaw.name,
            flawDescription: awakened.result.flaw.description,
          };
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
      version: 2,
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
        return persisted as Pick<GameState, 'started' | 'character' | 'currentSceneId'>;
      },
    },
  ),
);
