// Cauchemar 1 — Le Rivage Oublié.
// Ajouter une scène = ajouter un fichier JSON + une ligne ici.
import type { Scene } from '@/types/game';

import sceneArrival from './scene_arrival.json';
import sceneChoiceHub from './scene_choice_hub.json';
import sceneFleeOrFight from './scene_flee_or_fight.json';
import sceneHuntAftermath from './scene_hunt_aftermath.json';
import sceneCave from './scene_cave.json';
import sceneCliffTop from './scene_cliff_top.json';
import sceneDunesWalker from './scene_dunes_walker.json';
import sceneWalkerAftermath from './scene_walker_aftermath.json';
import sceneTower from './scene_tower.json';
import sceneTowerAfter from './scene_tower_after.json';
import sceneTidePools from './scene_tide_pools.json';
import sceneTidePoolsAfter from './scene_tide_pools_after.json';
import sceneAwakeningGate from './scene_awakening_gate.json';
import sceneAwakening from './scene_awakening.json';
import sceneFirstNight from './scene_first_night.json';
import sceneEndDemo from './scene_end_demo.json';

export const forgottenShoreScenes: Scene[] = [
  sceneArrival,
  sceneChoiceHub,
  sceneFleeOrFight,
  sceneHuntAftermath,
  sceneCave,
  sceneCliffTop,
  sceneDunesWalker,
  sceneWalkerAftermath,
  sceneTower,
  sceneTowerAfter,
  sceneTidePools,
  sceneTidePoolsAfter,
  sceneAwakeningGate,
  sceneAwakening,
  sceneFirstNight,
  sceneEndDemo,
] as Scene[];

export const FORGOTTEN_SHORE_START = 'n1_arrival';
