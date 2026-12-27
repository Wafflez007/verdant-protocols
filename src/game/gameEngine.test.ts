// game/gameEngine.test.ts
import { createGrid, GRID_SIZE } from "./grid";
import { gameState } from "./gameState";
import { LEVELS } from "./levels";
import { scrubTile, getScrubRadius } from "./scrubber";
import { runSuccession } from "./succession";
import { updateAnimals } from "./animalBehavior";
import { spawnAnimal } from "./rewilding";
import { purchaseTech, hasTech, getMaxEnergy } from "./research";
import { checkProgression, loadLevel, resetAllProgress } from "./progression";
import { calculateMetrics } from "./metrics";
import { loadSavedProgress, resetSavedProgress } from "./storage";
import { triggerRandomEvent } from "./events";

beforeEach(() => {
  window.localStorage.clear();
  resetAllProgress();
  gameState.hasStarted = true;
  gameState.isPaused = false;
  gameState.isCompleted = false;
});

describe("Map generation & levels", () => {
  test("generates all 3 map types with water, wetland, and toxic tiles", () => {
    const mapTypes = ["river", "desert", "marsh"] as const;
    for (const mapType of mapTypes) {
      const grid = createGrid(mapType);
      expect(grid.length).toBe(GRID_SIZE);
      expect(grid[0].length).toBe(GRID_SIZE);

      let water = 0;
      let wetland = 0;
      let toxic = 0;
      for (const row of grid) {
        for (const tile of row) {
          if (tile.biome === "water") water++;
          if (tile.biome === "wetland") wetland++;
          if (tile.biome === "toxic") toxic++;
        }
      }
      expect(water).toBeGreaterThan(0);
      expect(wetland).toBeGreaterThan(0);
      expect(toxic).toBeGreaterThan(0);
    }
  });

  test("has 3 balanced levels configured", () => {
    expect(LEVELS.length).toBe(3);
    expect(LEVELS[0].goals.biodiversity).toBe(3500);
    expect(LEVELS[1].goals.biodiversity).toBe(4500);
    expect(LEVELS[2].goals.biodiversity).toBe(5500);
  });
});

describe("Delta-time scrubber & tech upgrades", () => {
  test("normalizes energy drain and cleaning speed across frame rates (60Hz vs 120Hz)", () => {
    // 60Hz single step
    gameState.grid = createGrid("river");
    gameState.grid[10][10] = { biome: "toxic", toxicity: 100, moisture: 0, variation: 0.5 };
    gameState.sprayEnergy = 100;
    scrubTile(10, 10, 1 / 60);
    const tox60 = gameState.grid[10][10].toxicity;
    const energy60 = gameState.sprayEnergy;

    // 120Hz two half-steps
    gameState.grid = createGrid("river");
    gameState.grid[10][10] = { biome: "toxic", toxicity: 100, moisture: 0, variation: 0.5 };
    gameState.sprayEnergy = 100;
    scrubTile(10, 10, 1 / 120);
    scrubTile(10, 10, 1 / 120);
    const tox120 = gameState.grid[10][10].toxicity;
    const energy120 = gameState.sprayEnergy;

    expect(tox120).toBeCloseTo(tox60, 4);
    expect(energy120).toBeCloseTo(energy60, 4);
  });

  test("purchasing upgrades updates stats and persists in localStorage", () => {
    expect(getScrubRadius()).toBe(3);
    expect(getMaxEnergy()).toBe(100);

    gameState.biomass = 500;
    expect(purchaseTech("radius_1")).toBe(true);
    expect(purchaseTech("capacity_1")).toBe(true);

    expect(hasTech("radius_1")).toBe(true);
    expect(getScrubRadius()).toBe(4);
    expect(getMaxEnergy()).toBe(200);

    const saved = loadSavedProgress();
    expect(saved.unlockedTechs).toContain("radius_1");
    expect(saved.unlockedTechs).toContain("capacity_1");
    expect(saved.biomass).toBe(500 - 110 - 220);

    resetSavedProgress();
    expect(loadSavedProgress().unlockedTechs).toEqual([]);
  });

  test("scrubbing barren land hydrates soil", () => {
    gameState.grid[10][10] = { biome: "barren", toxicity: 0, moisture: 5, variation: 0.5 };
    gameState.sprayEnergy = 100;
    scrubTile(10, 10, 0.05);
    expect(gameState.grid[10][10].moisture).toBeGreaterThan(5);
  });
});

describe("Moisture diffusion, droughts & animal behaviors", () => {
  test("water radiates moisture to adjacent barren tiles preventing drought soft-lock", () => {
    gameState.grid = Array.from({ length: GRID_SIZE }, () =>
      Array.from({ length: GRID_SIZE }, () => ({
        biome: "barren" as const,
        toxicity: 0,
        moisture: 0,
        variation: 0.5,
      }))
    );
    gameState.grid[20][20] = { biome: "water", toxicity: 0, moisture: 100, variation: 0.5 };

    runSuccession();

    expect(gameState.grid[20][20].moisture).toBe(100);
    expect(gameState.grid[20][21].moisture).toBeGreaterThanOrEqual(12);
  });

  test("drought never drains water tiles", () => {
    const randomSpy = jest.spyOn(Math, "random").mockReturnValue(0.9); // Force drought branch
    gameState.grid[15][15] = { biome: "water", toxicity: 0, moisture: 100, variation: 0.5 };

    const result = triggerRandomEvent();
    expect(result.type).toBe("drought");
    expect(gameState.grid[15][15].biome).toBe("water");
    expect(gameState.grid[15][15].moisture).toBe(100);

    randomSpy.mockRestore();
  });

  test("wolves hunt rabbits when hungry and herbivore count exceeds safety threshold", () => {
    gameState.grid = Array.from({ length: GRID_SIZE }, () =>
      Array.from({ length: GRID_SIZE }, () => ({
        biome: "grass" as const,
        toxicity: 0,
        moisture: 60,
        variation: 0.5,
      }))
    );

    // Spawn 4 rabbits (>2 threshold) and 1 hungry wolf next to one
    spawnAnimal("herbivore", 10, 10);
    spawnAnimal("herbivore", 30, 30);
    spawnAnimal("herbivore", 40, 40);
    spawnAnimal("herbivore", 50, 50);
    const wolf = spawnAnimal("carnivore", 11, 10);
    wolf.energy = 40;

    updateAnimals();

    const remainingRabbits = gameState.animals.filter((a) => a.type === "herbivore").length;
    expect(remainingRabbits).toBe(3);
    expect(wolf.energy).toBeGreaterThan(60);
  });
});

describe("Progression & metrics", () => {
  test("completes level when biodiversity and pollution targets are met", () => {
    loadLevel(0);
    // Fill map with forest so biodiversity >> 3500 and pollution === 0%
    gameState.grid = Array.from({ length: GRID_SIZE }, () =>
      Array.from({ length: GRID_SIZE }, () => ({
        biome: "forest" as const,
        toxicity: 0,
        moisture: 80,
        variation: 0.5,
      }))
    );

    const listener = jest.fn();
    window.addEventListener("level-complete", listener);

    const metrics = calculateMetrics();
    expect(metrics.pollutionPercent).toBe(0);
    expect(metrics.biodiversityScore).toBeGreaterThan(LEVELS[0].goals.biodiversity);

    const completed = checkProgression();
    expect(completed).toBe(true);
    expect(gameState.isCompleted).toBe(true);
    expect(listener).toHaveBeenCalledTimes(1);

    window.removeEventListener("level-complete", listener);
  });
});
