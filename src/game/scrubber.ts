// game/scrubber.ts
import { gameState } from "./gameState";
import { GRID_SIZE } from "./grid";
import { hasTech } from "./research";
import { audioManager } from "./audio";
import { spawnPurifyBurst, spawnSprayParticles } from "./particles";

export function getScrubRadius(): number {
  let radius = 3;
  if (hasTech("radius_1")) radius += 1;
  if (hasTech("radius_2")) radius += 2;
  return radius;
}

export function scrubTile(centerX: number, centerY: number, dtSeconds: number = 1 / 60) {
  if (gameState.isPaused || gameState.isCompleted) return;

  if (gameState.sprayEnergy <= 0) {
    audioManager.stopScrubSound();
    audioManager.playEmptyEnergySound();
    return;
  }

  // Normalize to a 60fps reference step so 60Hz and 144Hz behave identically
  const clampedDt = Math.max(0.001, Math.min(dtSeconds, 0.05));
  const scale = clampedDt * 60;

  // ~15 energy/sec drain vs +10/sec base recharge (+30/sec with regen_1)
  gameState.sprayEnergy = Math.max(0, gameState.sprayEnergy - 0.25 * scale);
  if (gameState.sprayEnergy <= 0) {
    audioManager.stopScrubSound();
    audioManager.playEmptyEnergySound();
  }

  const radius = getScrubRadius();
  const basePower = hasTech("efficiency_1") ? 6.75 : 4.5;
  const power = basePower * scale;
  const hasSeeding = hasTech("seeding_1");

  // Emit visual spray mist particles
  if (Math.random() < 0.75) {
    spawnSprayParticles(centerX, centerY, radius);
  }

  for (let y = centerY - radius; y <= centerY + radius; y++) {
    for (let x = centerX - radius; x <= centerX + radius; x++) {
      if (x < 0 || x >= GRID_SIZE || y < 0 || y >= GRID_SIZE) continue;

      const dx = x - centerX;
      const dy = y - centerY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance > radius) continue;

      const tile = gameState.grid[y][x];

      if (tile.biome === "toxic") {
        const falloff = 1 - distance / (radius + 1);
        const cleanAmount = Math.max(0.4 * scale, power * falloff);
        tile.toxicity = Math.max(0, tile.toxicity - cleanAmount);

        if (tile.toxicity <= 0) {
          tile.biome = "barren";
          tile.toxicity = 0;
          tile.moisture = 60;

          let sproutedGrass = false;
          if (hasSeeding && Math.random() < 0.25) {
            tile.biome = "grass";
            tile.variation = Math.random();
            sproutedGrass = true;
          }

          if (Math.random() < 0.45) {
            spawnPurifyBurst(x, y, sproutedGrass);
          }
        }
      } else if (tile.biome === "barren") {
        // Water mist gently rehydrates barren soil (helps recover after droughts)
        tile.moisture = Math.min(70, tile.moisture + 0.8 * scale);

        // Bio-Seed Injection also works on hydrated barren land
        if (hasSeeding && tile.moisture >= 30 && Math.random() < 0.035 * scale) {
          tile.biome = "grass";
          tile.variation = Math.random();
          spawnPurifyBurst(x, y, true);
        }
      }
    }
  }
}
