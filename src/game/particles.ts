// game/particles.ts

export interface Particle {
  x: number; // Grid units (fractional)
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: "dot" | "ring";
}

const MAX_PARTICLES = 250;
const particles: Particle[] = [];

function pushParticle(p: Particle) {
  if (particles.length >= MAX_PARTICLES) {
    particles.shift();
  }
  particles.push(p);
}

export function spawnSprayParticles(gridX: number, gridY: number, radius: number) {
  const count = 2 + Math.floor(Math.random() * 2);
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.random() * radius * 0.85;
    const speed = 1.2 + Math.random() * 2.4;
    pushParticle({
      x: gridX + 0.5 + Math.cos(angle) * dist,
      y: gridY + 0.5 + Math.sin(angle) * dist,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.6,
      life: 0.28 + Math.random() * 0.22,
      maxLife: 0.5,
      size: 2 + Math.random() * 2.5,
      color: Math.random() > 0.35 ? "#38bdf8" : "#e0f2fe",
      kind: "dot",
    });
  }
}

export function spawnPurifyBurst(gridX: number, gridY: number, isGrass = false) {
  const count = isGrass ? 4 : 2;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.5 + Math.random() * 2.5;
    pushParticle({
      x: gridX + 0.5,
      y: gridY + 0.5,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.0,
      life: 0.4 + Math.random() * 0.25,
      maxLife: 0.65,
      size: isGrass ? 3.2 : 2.4,
      color: isGrass ? "#34d399" : "#a7f3d0",
      kind: "dot",
    });
  }
}

export function spawnEventRipple(gridX: number, gridY: number, color: string) {
  pushParticle({
    x: gridX + 0.5,
    y: gridY + 0.5,
    vx: 0,
    vy: 0,
    life: 1.1,
    maxLife: 1.1,
    size: 12,
    color,
    kind: "ring",
  });
}

export function clearParticles() {
  particles.length = 0;
}

export function getParticleCount(): number {
  return particles.length;
}

export function updateAndRenderParticles(
  ctx: CanvasRenderingContext2D,
  dtSeconds: number,
  tileSize: number
) {
  const dt = Math.min(dtSeconds, 0.05);

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }

    p.x += p.vx * dt;
    p.y += p.vy * dt;

    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    const px = p.x * tileSize;
    const py = p.y * tileSize;

    ctx.save();
    ctx.globalAlpha = alpha;
    if (p.kind === "ring") {
      const progress = 1 - alpha;
      const ringRadius = (1 + progress * 7) * tileSize;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(px, py, ringRadius, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(px, py, p.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
