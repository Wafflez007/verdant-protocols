// game/levels.ts
import { MapType } from "./types";

export type LevelConfig = {
  id: number;
  name: string;
  mapType: MapType;
  themeLabel: string;
  accentColor: string;
  goals: {
    biodiversity: number;
    pollution: number; // Max allowed pollution % (inclusive)
  };
  description: string;
  timeLimit: number;
};

export const LEVELS: LevelConfig[] = [
  {
    id: 0,
    name: "River Valley",
    mapType: "river",
    themeLabel: "Pastoral Valley",
    accentColor: "#10b981",
    goals: { biodiversity: 3500, pollution: 15 },
    description: "A polluted river valley. Scrub the banks to restore life along the current.",
    timeLimit: 180,
  },
  {
    id: 1,
    name: "Arid Wasteland",
    mapType: "desert",
    themeLabel: "Sunlit Dunes",
    accentColor: "#f59e0b",
    goals: { biodiversity: 4500, pollution: 10 },
    description: "Water is scarce here. Connect the scattered oases to survive the heatwaves.",
    timeLimit: 160,
  },
  {
    id: 2,
    name: "Toxic Archipelago",
    mapType: "marsh",
    themeLabel: "Verdant Mire",
    accentColor: "#06b6d4",
    goals: { biodiversity: 5500, pollution: 5 },
    description: "A fractured toxic marshland. Bridge the wetland islets and purge the mire.",
    timeLimit: 150,
  },
];
