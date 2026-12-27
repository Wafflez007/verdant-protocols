// game/input.ts
import { TILE_SIZE } from "./render";
import { GRID_SIZE } from "./grid";

export function canvasToGrid(
  canvas: HTMLCanvasElement,
  event: { clientX: number; clientY: number }
) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) {
    return { x: 0, y: 0 };
  }

  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  const rawX = ((event.clientX - rect.left) * scaleX) / TILE_SIZE;
  const rawY = ((event.clientY - rect.top) * scaleY) / TILE_SIZE;

  const x = Math.max(0, Math.min(GRID_SIZE - 1, Math.floor(rawX)));
  const y = Math.max(0, Math.min(GRID_SIZE - 1, Math.floor(rawY)));

  return { x, y };
}
