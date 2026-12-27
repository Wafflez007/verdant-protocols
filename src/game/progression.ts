// game/progression.ts
import { gameState } from "./gameState";
import { calculateMetrics } from "./metrics";
import { audioManager } from "./audio";
import { LEVELS } from "./levels";
import { createGrid } from "./grid";
import { getMaxEnergy } from "./research";
import { clearParticles } from "./particles";
import { resetSavedProgress, saveProgress } from "./storage";

export function checkProgression(): boolean {
  if (gameState.isCompleted) return false;

  const metrics = calculateMetrics();
  const currentLevel = LEVELS[gameState.currentLevelIndex];
  if (!currentLevel) return false;

  const isHealthy = metrics.biodiversityScore >= currentLevel.goals.biodiversity;
  const isClean = metrics.pollutionPercent <= currentLevel.goals.pollution;

  if (isHealthy && isClean) {
    completeLevel();
    return true;
  }
  return false;
}

function completeLevel() {
  gameState.isCompleted = true;
  gameState.isScrubbing = false;
  audioManager.stopScrubSound();
  audioManager.playWinSound();

  saveProgress({
    biomass: gameState.biomass,
    unlockedTechs: gameState.unlockedTechs,
  });

  const nextLevelIndex = gameState.currentLevelIndex + 1;
  const hasNextLevel = nextLevelIndex < LEVELS.length;

  window.dispatchEvent(
    new CustomEvent("level-complete", {
      detail: {
        hasNextLevel,
        nextLevelIndex,
        currentLevelIndex: gameState.currentLevelIndex,
        isGameOver: false,
      },
    })
  );
}

export function loadLevel(index: number) {
  const safeIndex = Math.max(0, Math.min(index, LEVELS.length - 1));
  const levelConfig = LEVELS[safeIndex];

  gameState.currentLevelIndex = safeIndex;
  gameState.isCompleted = false;
  gameState.isPaused = false;
  gameState.isScrubbing = false;
  gameState.grid = createGrid(levelConfig.mapType);
  gameState.animals = [];
  gameState.timeRemaining = levelConfig.timeLimit;
  gameState.levelElapsedSeconds = 0;
  gameState.sprayEnergy = getMaxEnergy();
  gameState.activeEvent = null;
  gameState.biomassPerSecond = 0;

  clearParticles();
  audioManager.stopScrubSound();
  audioManager.setTrack(levelConfig.mapType);
}

export function restartCurrentLevel() {
  loadLevel(gameState.currentLevelIndex);
}

export function resetAllProgress() {
  resetSavedProgress();
  gameState.biomass = 0;
  gameState.unlockedTechs = [];
  loadLevel(0);
}
