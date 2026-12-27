// game/succession.ts
import { gameState } from "./gameState";
import { getNeighbors } from "./neighbors";

export function runSuccession() {
  const grid = gameState.grid;
  const nextGrid = grid.map((row) => row.map((tile) => ({ ...tile })));
  let hasChanges = false;

  // Index pollinator locations for fast lookup during forest maturation
  const pollinatorTiles = new Set<string>();
  for (const animal of gameState.animals) {
    if (animal.type === "pollinator") {
      pollinatorTiles.add(`${animal.x},${animal.y}`);
    }
  }

  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      const tile = grid[y][x];
      const nextTile = nextGrid[y][x];

      // Water tiles always stay fully hydrated
      if (tile.biome === "water") {
        if (tile.moisture !== 100) {
          nextTile.moisture = 100;
          hasChanges = true;
        }
        continue;
      }

      // Skip toxic tiles — nothing grows until purified
      if (tile.biome === "toxic") continue;

      const neighbors = getNeighbors(x, y);

      // --- STEP 0: MOISTURE DIFFUSION (prevents drought soft-locks) ---
      let waterNeighbors = 0;
      let wetlandNeighbors = 0;
      let forestNeighbors = 0;
      let grassNeighbors = 0;
      let maxNeighborMoisture = 0;

      for (const n of neighbors) {
        if (n.moisture > maxNeighborMoisture) maxNeighborMoisture = n.moisture;
        if (n.biome === "water") waterNeighbors++;
        else if (n.biome === "wetland") wetlandNeighbors++;
        else if (n.biome === "forest") forestNeighbors++;
        else if (n.biome === "grass") grassNeighbors++;
      }

      let moistureDelta = 0;
      if (waterNeighbors > 0) {
        moistureDelta = Math.min(95 - tile.moisture, 12);
      } else if (wetlandNeighbors > 0) {
        moistureDelta = Math.min(75 - tile.moisture, 6);
      } else if (forestNeighbors >= 2) {
        moistureDelta = Math.min(65 - tile.moisture, 2);
      } else if (maxNeighborMoisture > tile.moisture + 8) {
        // Gentle moisture seepage across connected clean soil
        moistureDelta = Math.min(60 - tile.moisture, (maxNeighborMoisture - tile.moisture) * 0.12);
      }

      if (moistureDelta > 0.2) {
        nextTile.moisture = Math.min(100, tile.moisture + moistureDelta);
        hasChanges = true;
      }

      const effectiveMoisture = nextTile.moisture;
      const natureNeighbors = grassNeighbors + forestNeighbors + wetlandNeighbors;

      // --- RULE 1: Barren -> Grass ---
      if (tile.biome === "barren") {
        if (natureNeighbors > 0 && effectiveMoisture > 15 && Math.random() < 0.12) {
          nextTile.biome = "grass";
          nextTile.variation = Math.random();
          hasChanges = true;
        } else if (effectiveMoisture > 25 && Math.random() < 0.008) {
          // Wind-blown seeds allow distant scrubbed areas to sprout
          nextTile.biome = "grass";
          nextTile.variation = Math.random();
          hasChanges = true;
        }
      }

      // --- RULE 2: Grass -> Wetland (near water) ---
      if (tile.biome === "grass") {
        if (waterNeighbors >= 1 && effectiveMoisture > 65 && Math.random() < 0.05) {
          nextTile.biome = "wetland";
          nextTile.variation = Math.random();
          hasChanges = true;
        } else {
          // --- RULE 3: Grass -> Forest (dense nature + moisture; boosted by bees) ---
          const hasNearbyPollinator =
            pollinatorTiles.has(`${x},${y}`) ||
            pollinatorTiles.has(`${x + 1},${y}`) ||
            pollinatorTiles.has(`${x - 1},${y}`) ||
            pollinatorTiles.has(`${x},${y + 1}`) ||
            pollinatorTiles.has(`${x},${y - 1}`);

          const growthChance = hasNearbyPollinator ? 0.09 : 0.03;
          if (natureNeighbors >= 4 && effectiveMoisture > 40 && Math.random() < growthChance) {
            nextTile.biome = "forest";
            nextTile.variation = Math.random();
            hasChanges = true;
          }
        }
      }
    }
  }

  if (hasChanges) {
    gameState.grid = nextGrid;
  }
}
