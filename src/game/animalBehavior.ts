// game/animalBehavior.ts
import { gameState } from "./gameState";
import { GRID_SIZE } from "./grid";
import { Animal } from "./types";

function isValidMove(x: number, y: number): boolean {
  if (x < 0 || x >= GRID_SIZE || y < 0 || y >= GRID_SIZE) return false;
  const tile = gameState.grid[y][x];
  return tile.biome !== "toxic";
}

function scanForBiome(animal: Animal, targetBiomes: string[]): { x: number; y: number } | null {
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;

      const nx = animal.x + dx;
      const ny = animal.y + dy;

      if (isValidMove(nx, ny)) {
        const tile = gameState.grid[ny][nx];
        if (targetBiomes.includes(tile.biome)) {
          return { x: dx, y: dy };
        }
      }
    }
  }
  return null;
}

function findNearestHerbivore(wolf: Animal, maxDist: number): Animal | null {
  let closest: Animal | null = null;
  let closestDist = maxDist + 1;

  for (const candidate of gameState.animals) {
    if (candidate.type !== "herbivore" || candidate.energy <= 0) continue;
    const dist = Math.max(Math.abs(candidate.x - wolf.x), Math.abs(candidate.y - wolf.y));
    if (dist <= maxDist && dist < closestDist) {
      closest = candidate;
      closestDist = dist;
    }
  }
  return closest;
}

export function updateAnimals() {
  gameState.animals = gameState.animals.filter((a) => a.energy > 0);

  let herbivoreCount = gameState.animals.filter((a) => a.type === "herbivore").length;

  for (const animal of gameState.animals) {
    if (animal.energy <= 0) continue;

    const currentTile = gameState.grid[animal.y][animal.x];
    let moveX = 0;
    let moveY = 0;

    // --- SPECIES-SPECIFIC METABOLISM & AI ---
    if (animal.type === "carnivore") {
      // Wolves burn energy more slowly and hunt rabbits to control population
      animal.energy -= 1;

      if (animal.energy < 70 && herbivoreCount > 2) {
        const prey = findNearestHerbivore(animal, 5);
        if (prey) {
          const stepX = Math.sign(prey.x - animal.x);
          const stepY = Math.sign(prey.y - animal.y);
          if (isValidMove(animal.x + stepX, animal.y + stepY)) {
            moveX = stepX;
            moveY = stepY;
          }

          // Catch prey if adjacent or on same tile
          if (Math.abs(prey.x - (animal.x + moveX)) <= 1 && Math.abs(prey.y - (animal.y + moveY)) <= 1) {
            prey.energy = 0;
            herbivoreCount--;
            animal.energy = Math.min(100, animal.energy + 45);
          }
        }
      } else if (currentTile.biome === "forest") {
        // Resting in forest reduces hunger pressure
        animal.energy = Math.min(100, animal.energy + 0.8);
      }
    } else {
      // Herbivores & Pollinators feed on grass / forest / wetland
      if (currentTile.biome === "forest" || currentTile.biome === "grass" || currentTile.biome === "wetland") {
        animal.energy = Math.min(100, animal.energy + 4);
      } else {
        animal.energy -= 2;
      }

      if (animal.energy < 60) {
        const foodDir = scanForBiome(animal, ["forest", "wetland", "grass"]);
        if (foodDir) {
          moveX = foodDir.x;
          moveY = foodDir.y;
        }
      }
    }

    // Fallback safe random wander
    if (moveX === 0 && moveY === 0) {
      for (let i = 0; i < 3; i++) {
        const rx = Math.floor(Math.random() * 3) - 1;
        const ry = Math.floor(Math.random() * 3) - 1;
        if (isValidMove(animal.x + rx, animal.y + ry)) {
          moveX = rx;
          moveY = ry;
          break;
        }
      }
    }

    animal.x = Math.max(0, Math.min(GRID_SIZE - 1, animal.x + moveX));
    animal.y = Math.max(0, Math.min(GRID_SIZE - 1, animal.y + moveY));

    // --- ECOLOGICAL EFFECTS (Matching Field Guide) ---
    const newTile = gameState.grid[animal.y][animal.x];

    if (animal.type === "pollinator" && animal.energy > 50) {
      // Bees turn barren -> grass AND boost grass -> forest growth
      if (newTile.biome === "barren" && newTile.moisture > 10 && Math.random() < 0.2) {
        newTile.biome = "grass";
        newTile.variation = Math.random();
        animal.energy -= 4;
      } else if (newTile.biome === "grass" && newTile.moisture > 30 && Math.random() < 0.1) {
        newTile.biome = "forest";
        newTile.variation = Math.random();
        animal.energy -= 5;
      }
    } else if (animal.type === "herbivore" && animal.energy > 65) {
      // Rabbits spread grass seeds across barren soil
      if (newTile.biome === "barren" && newTile.moisture > 10 && Math.random() < 0.15) {
        newTile.biome = "grass";
        newTile.variation = Math.random();
        animal.energy -= 4;
      }
    }
  }

  // Clean up any prey caught during this tick
  gameState.animals = gameState.animals.filter((a) => a.energy > 0);
}
