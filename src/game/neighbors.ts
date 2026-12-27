// game/neighbors.ts
import { gameState } from "./gameState";
import { Tile } from "./types";
import { GRID_SIZE } from "./grid";

export function getNeighbors(x: number, y: number): Tile[] {
  const neighbors: Tile[] = [];
  const grid = gameState.grid;

  if (y > 0) {
    if (x > 0) neighbors.push(grid[y - 1][x - 1]);
    neighbors.push(grid[y - 1][x]);
    if (x < GRID_SIZE - 1) neighbors.push(grid[y - 1][x + 1]);
  }

  if (x > 0) neighbors.push(grid[y][x - 1]);
  if (x < GRID_SIZE - 1) neighbors.push(grid[y][x + 1]);

  if (y < GRID_SIZE - 1) {
    if (x > 0) neighbors.push(grid[y + 1][x - 1]);
    neighbors.push(grid[y + 1][x]);
    if (x < GRID_SIZE - 1) neighbors.push(grid[y + 1][x + 1]);
  }

  return neighbors;
}
