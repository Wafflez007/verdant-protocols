# Verdant Protocols

An ecological restoration strategy game built with **React**, **TypeScript**, **HTML5 Canvas**, and synthesized **Web Audio**. Scrub toxic wastelands, diffuse moisture from natural water sources, foster living food chains, and unlock persistent restoration protocols across three distinct sectors.

## Features

- **3 Distinct Sectors with Per-Map Procedural Soundtracks**
  1. **River Valley** (*Pastoral Valley*) — Restore a polluted river corridor (`3,500` Biodiversity, `≤15%` Toxicity, `180s`).
  2. **Arid Wasteland** (*Sunlit Dunes*) — Connect scarce desert oases while weathering heatwaves (`4,500` Biodiversity, `≤10%` Toxicity, `160s`).
  3. **Toxic Archipelago** (*Verdant Mire*) — Bridge fractured wetland islets and purge dense toxic pools (`5,500` Biodiversity, `≤5%` Toxicity, `150s`).
- **Living Cellular Ecosystem**
  - **Moisture Diffusion**: Water and wetlands continuously radiate moisture outward, and scrubbing mists dry soil so droughts stay tense without soft-locking.
  - **Fauna Roles**:
    - 🐇 **Rabbits** graze on grass/forest and spread grass seeds onto nearby barren soil.
    - 🐝 **Bees** pollinate barren land into grass and accelerate grass-to-forest growth.
    - 🐺 **Wolves** hunt overpopulated rabbits to maintain ecological balance.
- **Persistent 3-Tier Research Lab**
  - Earn Biomass (`🧬`) from biodiversity and invest in upgrades that persist across retries and browser sessions via `localStorage`:
    - *Tier 1*: **High-Pressure Nozzle** (`45`), **Wide-Angle Spray** (`110`)
    - *Tier 2*: **Reserve Tank** (`220`), **Solar Capacitor** (`380`)
    - *Tier 3*: **Industrial Sprayer** (`650`), **Bio-Seed Injection** (`950`)
- **Tactile Visuals & Audio**
  - Live brush-radius indicator, water mist & purification particles, animated water shimmer, canopy trees, smooth animal gliding, and independent **BGM** / **SFX** mute toggles.

## Controls

| Input | Action |
| --- | --- |
| **Click / Touch & Drag** | Scrub toxic waste & mist barren soil |
| **`Space` / `P`** | Pause / Resume simulation |
| **`M`** | Toggle BGM mute |
| **Top HUD Bar** | Pause, Restart Sector, BGM Mute, SFX Mute, Reset Save |

## Development Scripts

```bash
# Install dependencies
npm install

# Run development server (http://localhost:3000)
npm start

# Run unit & UI test suite
npm test

# Build optimized production bundle
npm run build
```
