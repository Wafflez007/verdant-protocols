// game/render.ts
import { gameState } from "./gameState";
import { getScrubRadius } from "./scrubber";

export const TILE_SIZE = 16;

function getBiomeStyle(biome: string, variation: number, toxicity: number, wave: number): string {
  switch (biome) {
    case "toxic": {
      const cleanFactor = 100 - toxicity;
      const r = Math.floor(54 + cleanFactor * 0.9 + variation * 14);
      const g = Math.floor(46 + cleanFactor * 0.85 + variation * 10);
      const b = Math.floor(62 + cleanFactor * 0.95 + variation * 16);
      return `rgb(${r}, ${g}, ${b})`;
    }
    case "barren":
      return `hsl(30, ${30 + variation * 20}%, ${29 + variation * 10}%)`;
    case "grass":
      return `hsl(${102 + variation * 20}, 58%, ${38 + variation * 14}%)`;
    case "wetland":
      return `hsl(172, 50%, ${33 + variation * 10}%)`;
    case "forest":
      return `hsl(${124 + variation * 26}, 66%, ${21 + variation * 8}%)`;
    case "water":
      return `hsl(214, 80%, ${38 + variation * 8 + wave * 4}%)`;
    default:
      return "#000000";
  }
}

export function renderGrid(ctx: CanvasRenderingContext2D, nowMs: number = 0) {
  const grid = gameState.grid;
  const t = nowMs * 0.0025;

  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      const tile = grid[y][x];
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;

      const wave = tile.biome === "water" ? Math.sin(t + x * 0.65 + y * 0.45) : 0;
      ctx.fillStyle = getBiomeStyle(tile.biome, tile.variation, tile.toxicity, wave);
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

      // Procedural micro-details for richer visual feedback
      if (tile.biome === "forest") {
        // Layered tree canopy dots
        const offsetX = (tile.variation - 0.5) * 4;
        const offsetY = ((tile.variation * 7.3) % 1 - 0.5) * 4;
        ctx.fillStyle = "rgba(6, 78, 59, 0.55)";
        ctx.beginPath();
        ctx.arc(px + TILE_SIZE * 0.52 + offsetX, py + TILE_SIZE * 0.56 + offsetY, 5.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgba(52, 211, 153, 0.28)";
        ctx.beginPath();
        ctx.arc(px + TILE_SIZE * 0.44 + offsetX, py + TILE_SIZE * 0.42 + offsetY, 3.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (tile.biome === "water" && wave > 0.55) {
        // Soft water shimmer highlight
        ctx.fillStyle = "rgba(186, 230, 253, 0.24)";
        ctx.fillRect(px + 3, py + 6, TILE_SIZE - 7, 2);
      } else if (tile.biome === "wetland" && tile.variation > 0.45) {
        // Tiny marsh reed strokes
        ctx.fillStyle = "rgba(167, 243, 208, 0.3)";
        ctx.fillRect(px + 4, py + 4, 2, 6);
        ctx.fillRect(px + 10, py + 7, 2, 5);
      } else if (tile.biome === "toxic" && tile.toxicity > 75 && tile.variation > 0.86) {
        // Subtle bubbling toxic sludge speck
        const pulse = 0.5 + 0.5 * Math.sin(t * 1.8 + x * 1.7 + y * 2.1);
        ctx.fillStyle = `rgba(192, 132, 252, ${0.18 + pulse * 0.22})`;
        ctx.beginPath();
        ctx.arc(px + 8, py + 8, 1.5 + pulse * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

// --- ANIMAL RENDERING (Smooth Gliding Interpolation) ---

const ANIMAL_ICONS: Record<string, string> = {
  herbivore: "🐇",
  carnivore: "🐺",
  pollinator: "🐝",
  default: "🐾",
};

export function renderAnimals(ctx: CanvasRenderingContext2D, dtSeconds: number = 1 / 60) {
  const lerp = Math.min(1, Math.max(0.05, dtSeconds * 12));

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `${TILE_SIZE - 2}px sans-serif`;

  for (const animal of gameState.animals) {
    // Smoothly glide toward logical tile position
    if (!gameState.isPaused) {
      animal.renderX += (animal.x - animal.renderX) * lerp;
      animal.renderY += (animal.y - animal.renderY) * lerp;
    }

    const cx = animal.renderX * TILE_SIZE + TILE_SIZE / 2;
    const cy = animal.renderY * TILE_SIZE + TILE_SIZE / 2;

    const icon = ANIMAL_ICONS[animal.type] || ANIMAL_ICONS.default;

    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 4;
    ctx.fillText(icon, cx, cy);
    ctx.shadowBlur = 0;

    if (animal.energy < 90) {
      const barWidth = TILE_SIZE - 2;
      const barHeight = 3;
      const barX = cx - barWidth / 2;
      const barY = cy - TILE_SIZE / 2 - 3;

      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(barX, barY, barWidth, barHeight);

      const healthPct = Math.max(0, animal.energy / 100);
      ctx.fillStyle = healthPct > 0.4 ? "#22c55e" : "#ef4444";
      ctx.fillRect(barX, barY, barWidth * healthPct, barHeight);
    }

    if (animal.energy < 20) {
      ctx.font = "10px sans-serif";
      ctx.fillText("⚡", cx + TILE_SIZE / 2, cy - TILE_SIZE / 2);
      ctx.font = `${TILE_SIZE - 2}px sans-serif`;
    }
  }
}

// --- LIVE BRUSH RADIUS INDICATOR ---

export function renderBrushCursor(
  ctx: CanvasRenderingContext2D,
  pos: { x: number; y: number } | null,
  nowMs: number = 0
) {
  if (!pos || !gameState.hasStarted || gameState.isPaused || gameState.isCompleted) return;

  const radiusTiles = getScrubRadius();
  const radiusPx = (radiusTiles + 0.35) * TILE_SIZE;
  const cx = pos.x * TILE_SIZE + TILE_SIZE / 2;
  const cy = pos.y * TILE_SIZE + TILE_SIZE / 2;

  const isOutOfEnergy = gameState.sprayEnergy <= 0;
  const isActive = gameState.isScrubbing && !isOutOfEnergy;
  const pulse = 0.5 + 0.5 * Math.sin(nowMs * 0.012);

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radiusPx, 0, Math.PI * 2);

  if (isOutOfEnergy) {
    ctx.strokeStyle = `rgba(239, 68, 68, ${0.55 + pulse * 0.4})`;
    ctx.fillStyle = "rgba(239, 68, 68, 0.08)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 4]);
  } else if (isActive) {
    ctx.strokeStyle = `rgba(34, 211, 238, ${0.75 + pulse * 0.25})`;
    ctx.fillStyle = "rgba(34, 211, 238, 0.12)";
    ctx.lineWidth = 3;
    ctx.shadowColor = "#22d3ee";
    ctx.shadowBlur = 12;
  } else {
    ctx.strokeStyle = "rgba(56, 189, 248, 0.65)";
    ctx.fillStyle = "rgba(56, 189, 248, 0.05)";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
  }

  ctx.fill();
  ctx.stroke();

  // Center reticle dot
  ctx.setLineDash([]);
  ctx.shadowBlur = 0;
  ctx.fillStyle = isOutOfEnergy ? "#ef4444" : "#22d3ee";
  ctx.beginPath();
  ctx.arc(cx, cy, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
