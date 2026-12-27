import { MapType, Tile } from "./types";

export const GRID_SIZE = 64;

function createTile(biome: "toxic" | "water" | "wetland", moisture = 0): Tile {
  return {
    toxicity: biome === "toxic" ? 100 : 0,
    moisture,
    biome,
    variation: Math.random(),
  };
}

export function createGrid(mapType: MapType = "river"): Tile[][] {
  return Array.from({ length: GRID_SIZE }, (_, y) =>
    Array.from({ length: GRID_SIZE }, (_, x) => {
      // --- MAP 1: RIVER VALLEY ---
      if (mapType === "river") {
        const riverCenter = Math.floor(GRID_SIZE / 2 + Math.sin(y / 4) * 5);

        if (Math.abs(x - riverCenter) < 2) return createTile("water", 100);
        if (Math.abs(x - riverCenter) < 4) return createTile("wetland", 80);
      }

      // --- MAP 2: ARID WASTELAND ---
      else if (mapType === "desert") {
        const noise = Math.sin(x / 5) * Math.cos(y / 5) + Math.sin((x + y) / 10);

        if (noise > 1.2) return createTile("water", 100);
        if (noise > 0.85) return createTile("wetland", 65);
      }

      // --- MAP 3: TOXIC ARCHIPELAGO (Marsh) ---
      else if (mapType === "marsh") {
        // Winding dual channels + scattered marsh lagoons
        const channelA = Math.abs(y - (GRID_SIZE * 0.33 + Math.sin(x / 6) * 5));
        const channelB = Math.abs(x - (GRID_SIZE * 0.65 + Math.cos(y / 6) * 5));
        const lagoonNoise =
          Math.sin(x / 4.5) * Math.sin(y / 4.5) + Math.cos((x - y) / 9) * 0.6;

        if (channelA < 1.6 || channelB < 1.6 || lagoonNoise > 1.05) {
          return createTile("water", 100);
        }
        if (channelA < 3.0 || channelB < 3.0 || lagoonNoise > 0.72) {
          return createTile("wetland", 75);
        }
      }

      return createTile("toxic", 0);
    })
  );
}
