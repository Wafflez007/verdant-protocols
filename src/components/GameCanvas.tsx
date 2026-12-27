import { useEffect, useRef } from "react";
import { renderAnimals, renderBrushCursor, renderGrid, TILE_SIZE } from "../game/render";
import { gameState } from "../game/gameState";
import { canvasToGrid } from "../game/input";
import { scrubTile } from "../game/scrubber";
import { stopSimulation } from "../game/simulation";
import { GRID_SIZE } from "../game/grid";
import { audioManager } from "../game/audio";
import { updateAndRenderParticles } from "../game/particles";

export default function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerGridPos = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const updatePointerPos = (e: PointerEvent) => {
      pointerGridPos.current = canvasToGrid(canvas, e);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!gameState.hasStarted || gameState.isPaused || gameState.isCompleted) return;
      e.preventDefault();
      if (canvas.setPointerCapture) {
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if capture is unsupported in test environments
        }
      }
      updatePointerPos(e);
      gameState.isScrubbing = true;
      if (gameState.sprayEnergy > 0) {
        audioManager.startScrubSound();
      } else {
        audioManager.playEmptyEnergySound();
      }
    };

    const onPointerUp = () => {
      gameState.isScrubbing = false;
      audioManager.stopScrubSound();
    };

    const onPointerLeave = () => {
      pointerGridPos.current = null;
      gameState.isScrubbing = false;
      audioManager.stopScrubSound();
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointerPos(e);
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);

    let animationFrameId: number;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dtSeconds = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // 1. Delta-time normalized continuous scrubbing
      if (
        gameState.hasStarted &&
        !gameState.isPaused &&
        !gameState.isCompleted &&
        gameState.isScrubbing &&
        pointerGridPos.current
      ) {
        scrubTile(pointerGridPos.current.x, pointerGridPos.current.y, dtSeconds);
      }

      // 2. Render layers
      renderGrid(ctx, now);
      renderAnimals(ctx, dtSeconds);
      updateAndRenderParticles(ctx, gameState.isPaused ? 0 : dtSeconds, TILE_SIZE);
      renderBrushCursor(ctx, pointerGridPos.current, now);

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationFrameId);
      stopSimulation();
      audioManager.stopScrubSound();
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  const canvasSize = GRID_SIZE * TILE_SIZE;

  return (
    <canvas
      ref={canvasRef}
      width={canvasSize}
      height={canvasSize}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        touchAction: "none",
        userSelect: "none",
        cursor: "crosshair",
      }}
    />
  );
}
