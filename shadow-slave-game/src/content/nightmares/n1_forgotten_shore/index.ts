// Cauchemar 1 — Le Rivage Oublié.
// Ajouter une scène = ajouter un fichier JSON + une ligne ici.
import type { Scene } from '@/types/game';

import sceneArrival from './scene_arrival.json';
import sceneChoiceHub from './scene_choice_hub.json';
import sceneFleeOrFight from './scene_flee_or_fight.json';
import sceneEndDemo from './scene_end_demo.json';

export const forgottenShoreScenes: Scene[] = [
  sceneArrival,
  sceneChoiceHub,
  sceneFleeOrFight,
  sceneEndDemo,
] as Scene[];

export const FORGOTTEN_SHORE_START = 'n1_arrival';
