// game/events.ts
import { gameState } from "./gameState";
import { GRID_SIZE } from "./grid";
import { RandomEventType } from "./types";
import { audioManager } from "./audio";
import { spawnEventRipple } from "./particles";

export interface RandomEventResult {
  message: string;
  type: RandomEventType;
  epicenter?: { x: number; y: number };
}

export function triggerRandomEvent(): RandomEventResult {
  const roll = Math.random();

  // 1. TOXIC SPILL (40% chance when an event fires)
  if (roll < 0.4) {
    const cx = 4 + Math.floor(Math.random() * (GRID_SIZE - 8));
    const cy = 4 + Math.floor(Math.random() * (GRID_SIZE - 8));

    for (let y = cy - 4; y <= cy + 4; y++) {
      for (let x = cx - 4; x <= cx + 4; x++) {
        if (x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE) {
          const tile = gameState.grid[y][x];
          // Preserve water sources so maps remain solvable
          if (tile.biome !== "water" && Math.random() < 0.65) {
            tile.biome = "toxic";
            tile.toxicity = 100;
          }
        }
      }
    }

    spawnEventRipple(cx, cy, "#ef4444");
    audioManager.playEventSound("toxic");
    return {
      message: "⚠️ TOXIC LEAK DETECTED",
      type: "toxic",
      epicenter: { x: cx, y: cy },
    };
  }

  // 2. HEATWAVE / DROUGHT (60% chance)
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const tile = gameState.grid[y][x];
      if (tile.biome === "water") continue;

      const floor = tile.biome === "wetland" ? 15 : 0;
      tile.moisture = Math.max(floor, tile.moisture - 25);

      if (tile.biome === "grass" && tile.moisture < 10) {
        tile.biome = "barren";
      }
    }
  }

  spawnEventRipple(Math.floor(GRID_SIZE / 2), Math.floor(GRID_SIZE / 2), "#f59e0b");
  audioManager.playEventSound("drought");
  return {
    message: "☀️ HEATWAVE: MOISTURE DROPPING",
    type: "drought",
  };
}
