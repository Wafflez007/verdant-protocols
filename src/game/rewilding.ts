// game/rewilding.ts
import { gameState } from "./gameState";
import { Animal, AnimalType } from "./types";
import { GRID_SIZE } from "./grid";

export function spawnAnimal(type: AnimalType, x: number, y: number): Animal {
  const animal: Animal = {
    id: String(gameState.nextAnimalId++),
    type,
    x,
    y,
    renderX: x,
    renderY: y,
    energy: 100,
  };
  gameState.animals.push(animal);
  return animal;
}

export function trySpawnAnimals() {
  if (gameState.animals.length >= 50) return;

  const grid = gameState.grid;

  for (let i = 0; i < 5; i++) {
    const x = Math.floor(Math.random() * GRID_SIZE);
    const y = Math.floor(Math.random() * GRID_SIZE);
    const tile = grid[y][x];

    // 1. BEES (Pollinators)
    if ((tile.biome === "grass" || tile.biome === "wetland") && Math.random() < 0.05) {
      spawnAnimal("pollinator", x, y);
    }

    // 2. RABBITS (Herbivores)
    if (tile.biome === "forest" && Math.random() < 0.08) {
      spawnAnimal("herbivore", x, y);
    } else if (tile.biome === "grass" && Math.random() < 0.015) {
      spawnAnimal("herbivore", x, y);
    }

    // 3. WOLVES (Carnivores — only spawn when herbivore population can sustain them)
    if (tile.biome === "forest" && Math.random() < 0.04) {
      const herbivoreCount = gameState.animals.filter((a) => a.type === "herbivore").length;
      const carnivoreCount = gameState.animals.filter((a) => a.type === "carnivore").length;

      if (herbivoreCount > 4 && carnivoreCount < Math.floor(herbivoreCount / 3)) {
        spawnAnimal("carnivore", x, y);
      }
    }
  }
}
