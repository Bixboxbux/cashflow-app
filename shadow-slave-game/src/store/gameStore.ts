import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Character, Choice } from '@/types/game';
import { resolveChoice, type Resolution } from '@/engine/resolve';
import { applyEffect } from '@/engine/effects';
import { createDefaultCharacter } from '@/content/character';
import { START_SCENE_ID } from '@/content/scenes';

interface GameState {
  character: Character;
  currentSceneId: string;
  /** Feedback du dernier choix (transitoire, non persisté). */
  lastResolution: Resolution | null;
  chooseChoice: (choice: Choice) => void;
  dismissResolution: () => void;
  resetGame: () => void;
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      character: createDefaultCharacter(),
      currentSceneId: START_SCENE_ID,
      lastResolution: null,

      chooseChoice: (choice) => {
        const resolution = resolveChoice(choice, get().character);
        const character = applyEffect(resolution.outcome.effects, get().character);
        set({
          character,
          currentSceneId: resolution.outcome.goto ?? get().currentSceneId,
          lastResolution: resolution,
        });
      },

      dismissResolution: () => set({ lastResolution: null }),

      resetGame: () =>
        set({
          character: createDefaultCharacter(),
          currentSceneId: START_SCENE_ID,
          lastResolution: null,
        }),
    }),
    {
      name: 'nightmare-awakening-save',
      version: 1,
      // Ne persister que l'état de partie, jamais l'état d'UI transitoire.
      partialize: (state) => ({
        character: state.character,
        currentSceneId: state.currentSceneId,
      }),
      // migrate() sera ajouté quand le schéma évoluera (version 2+).
    },
  ),
);
