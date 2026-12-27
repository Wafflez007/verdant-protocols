import { Tile, Animal, TechId, ActiveEvent } from "./types";
import { createGrid } from "./grid";
import { LEVELS } from "./levels";
import { loadSavedProgress } from "./storage";

export type { TechId } from "./types";

const initialSave = loadSavedProgress();

export const gameState: {
  grid: Tile[][];
  isScrubbing: boolean;
  animals: Animal[];
  nextAnimalId: number;
  isCompleted: boolean;
  isPaused: boolean;
  hasStarted: boolean;
  biomass: number;
  biomassPerSecond: number;
  unlockedTechs: TechId[];
  timeRemaining: number;
  levelElapsedSeconds: number;
  sprayEnergy: number;
  currentLevelIndex: number;
  activeEvent: ActiveEvent | null;
} = {
  grid: createGrid(LEVELS[0].mapType),
  isScrubbing: false,
  animals: [],
  nextAnimalId: 1,
  isCompleted: false,
  isPaused: false,
  hasStarted: false,
  biomass: initialSave.biomass,
  biomassPerSecond: 0,
  unlockedTechs: [...initialSave.unlockedTechs],
  timeRemaining: LEVELS[0].timeLimit,
  levelElapsedSeconds: 0,
  sprayEnergy: 100,
  currentLevelIndex: 0,
  activeEvent: null,
};
