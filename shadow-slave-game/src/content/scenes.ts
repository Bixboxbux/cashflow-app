// Registre global des scènes, tous Cauchemars confondus.
import type { Scene } from '@/types/game';
import {
  forgottenShoreScenes,
  FORGOTTEN_SHORE_START,
} from './nightmares/n1_forgotten_shore';

const allScenes: Scene[] = [...forgottenShoreScenes];

const sceneIndex = new Map<string, Scene>(allScenes.map((s) => [s.id, s]));

export const START_SCENE_ID = FORGOTTEN_SHORE_START;

export function getScene(id: string): Scene | undefined {
  return sceneIndex.get(id);
}
