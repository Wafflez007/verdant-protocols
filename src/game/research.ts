// game/research.ts
import { gameState } from "./gameState";
import { TechId } from "./types";
import { saveProgress } from "./storage";
import { audioManager } from "./audio";

export type TechDefinition = {
  id: TechId;
  name: string;
  description: string;
  cost: number;
  tier: 1 | 2 | 3;
};

// Sorted cheapest -> most powerful (OP upgrades priced highest)
export const TECH_TREE: TechDefinition[] = [
  // --- TIER 1: BASICS ---
  {
    id: "efficiency_1",
    name: "High-Pressure Nozzle",
    description: "Scrubber cleans toxic waste 50% faster.",
    cost: 45,
    tier: 1,
  },
  {
    id: "radius_1",
    name: "Wide-Angle Spray",
    description: "Increases scrubber brush radius by +1.",
    cost: 110,
    tier: 1,
  },

  // --- TIER 2: ENERGY MANAGEMENT ---
  {
    id: "capacity_1",
    name: "Reserve Tank",
    description: "Doubles maximum spray energy to 200.",
    cost: 220,
    tier: 2,
  },
  {
    id: "regen_1",
    name: "Solar Capacitor",
    description: "Spray energy recharges 3x faster when resting.",
    cost: 380,
    tier: 2,
  },

  // --- TIER 3: HIGH-IMPACT PROTOCOLS ---
  {
    id: "radius_2",
    name: "Industrial Sprayer",
    description: "Massively expands brush radius (+2 additional tiles).",
    cost: 650,
    tier: 3,
  },
  {
    id: "seeding_1",
    name: "Bio-Seed Injection",
    description: "Scrubbing instantly sprouts grass on purified & barren soil.",
    cost: 950,
    tier: 3,
  },
];

export function hasTech(techId: TechId): boolean {
  return gameState.unlockedTechs.includes(techId);
}

export function getMaxEnergy(): number {
  return hasTech("capacity_1") ? 200 : 100;
}

export function purchaseTech(techId: TechId): boolean {
  const tech = TECH_TREE.find((t) => t.id === techId);
  if (!tech) return false;

  if (gameState.biomass >= tech.cost && !gameState.unlockedTechs.includes(techId)) {
    gameState.biomass -= tech.cost;
    gameState.unlockedTechs.push(techId);

    // Instant bonus energy when buying Reserve Tank
    if (techId === "capacity_1") {
      gameState.sprayEnergy = Math.min(200, gameState.sprayEnergy + 100);
    }

    audioManager.playTechBuySound();
    saveProgress({
      biomass: gameState.biomass,
      unlockedTechs: gameState.unlockedTechs,
    });
    return true;
  }
  return false;
}
