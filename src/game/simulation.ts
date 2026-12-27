// game/simulation.ts
import { runSuccession } from "./succession";
import { trySpawnAnimals } from "./rewilding";
import { updateAnimals } from "./animalBehavior";
import { checkProgression } from "./progression";
import { gameState } from "./gameState";
import { calculateMetrics } from "./metrics";
import { triggerRandomEvent } from "./events";
import { getMaxEnergy, hasTech } from "./research";
import { audioManager } from "./audio";
import { saveProgress } from "./storage";

let intervalId: number | null = null;
let tickCount = 0;

export function isSimulationRunning(): boolean {
  return intervalId !== null;
}

export function setPaused(paused: boolean) {
  gameState.isPaused = paused;
  if (paused) {
    gameState.isScrubbing = false;
    audioManager.stopScrubSound();
  }
}

export function startSimulation() {
  if (intervalId !== null) return;

  // 10 ticks per second (100ms)
  intervalId = window.setInterval(() => {
    if (!gameState.hasStarted || gameState.isPaused || gameState.isCompleted) {
      return;
    }

    tickCount++;

    // Clear expired random event banner
    if (gameState.activeEvent && Date.now() > gameState.activeEvent.expiresAt) {
      gameState.activeEvent = null;
    }

    // 1. FAST UPDATES (Every 100ms)
    updateAnimals();

    // STAMINA RECHARGE (when not actively scrubbing)
    if (!gameState.isScrubbing) {
      const rechargeRate = hasTech("regen_1") ? 3 : 1;
      const maxEnergy = getMaxEnergy();
      gameState.sprayEnergy = Math.min(maxEnergy, gameState.sprayEnergy + rechargeRate);
    }

    // 2. MEDIUM UPDATES (Every 500ms)
    if (tickCount % 5 === 0) {
      trySpawnAnimals();
    }

    // 3. SLOW UPDATES (Every 1000ms)
    if (tickCount % 10 === 0) {
      gameState.levelElapsedSeconds++;

      runSuccession();
      const won = checkProgression();
      if (won) {
        stopSimulation();
        return;
      }

      // TIMER LOGIC
      if (gameState.timeRemaining > 0 && !gameState.isCompleted) {
        gameState.timeRemaining--;

        if (gameState.timeRemaining <= 0) {
          gameState.isScrubbing = false;
          audioManager.stopScrubSound();
          audioManager.playGameOverSound();
          saveProgress({
            biomass: gameState.biomass,
            unlockedTechs: gameState.unlockedTechs,
          });

          window.dispatchEvent(
            new CustomEvent("level-complete", {
              detail: {
                hasNextLevel: false,
                nextLevelIndex: gameState.currentLevelIndex,
                currentLevelIndex: gameState.currentLevelIndex,
                isGameOver: true,
              },
            })
          );
          stopSimulation();
          return;
        }
      }

      // RANDOM EVENTS (2% chance/sec after a 15s grace period)
      if (gameState.levelElapsedSeconds >= 15 && !gameState.activeEvent && Math.random() < 0.02) {
        const result = triggerRandomEvent();
        gameState.activeEvent = {
          message: result.message,
          type: result.type,
          expiresAt: Date.now() + 5000,
        };
      }

      // BIOMASS INCOME (smoothly scaled so early & late upgrades feel rewarding)
      const metrics = calculateMetrics();
      if (metrics.biodiversityScore > 0) {
        const income = Math.max(1, Math.round(metrics.biodiversityScore / 450));
        gameState.biomassPerSecond = income;
        gameState.biomass += income;
      } else {
        gameState.biomassPerSecond = 0;
      }

      // Periodically persist biomass every 5 seconds
      if (gameState.levelElapsedSeconds % 5 === 0) {
        saveProgress({
          biomass: gameState.biomass,
          unlockedTechs: gameState.unlockedTechs,
        });
      }
    }
  }, 100);
}

export function stopSimulation() {
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
}
