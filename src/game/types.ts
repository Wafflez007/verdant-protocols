// game/types.ts

export type MapType = "river" | "desert" | "marsh";

export type Biome =
  | "toxic"
  | "barren"
  | "grass"
  | "water"
  | "wetland"
  | "forest";

export type Tile = {
  toxicity: number;   // 0–100
  moisture: number;   // 0–100
  biome: Biome;
  // Number between 0 and 1 assigned at creation for visual variation
  variation: number;
};

export type AnimalType = "herbivore" | "carnivore" | "pollinator";

export interface Animal {
  id: string;
  x: number;
  y: number;
  renderX: number;
  renderY: number;
  type: AnimalType;
  energy: number;
}

export type TechId =
  | "efficiency_1"
  | "radius_1"
  | "radius_2"
  | "regen_1"
  | "capacity_1"
  | "seeding_1";

export type RandomEventType = "toxic" | "drought";

export interface ActiveEvent {
  message: string;
  type: RandomEventType;
  expiresAt: number;
}
