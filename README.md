# 🌱 Verdant Protocols

A browser-based ecological restoration strategy game built with **React**, **TypeScript**, **HTML5 Canvas**, and synthesized **Web Audio**. Scrub toxic wastelands, diffuse moisture from natural water sources, cultivate living food chains, and unlock persistent restoration tech across three distinct sectors.

## 📍 Overview

The biosphere is collapsing across three contaminated regions. Your directive is to purify toxic sludge, guide dynamic biome succession (`toxic` → `barren` → `grass` → `wetland` / `forest`), foster balanced wildlife populations, and hit each sector's biodiversity and toxicity targets before time runs out.

### 🎮 Core Gameplay Loop
- **Purify & Hydrate**: Click or touch-drag across the 64×64 grid to scrub toxic waste and mist dry soil, normalized by delta-time so scrubbing feels identical on 60Hz and high-refresh monitors.
- **Moisture Diffusion & Biome Succession**: Water and wetlands continuously radiate moisture outward to neighboring tiles, letting forests regrow and ecosystems recover even after heatwave droughts.
- **Living Fauna Food Chain**:
  - 🐇 **Rabbits (Herbivores)** graze on grassland/forest and spread grass seeds onto nearby barren soil.
  - 🐝 **Bees (Pollinators)** turn barren soil into grass and accelerate grass-to-forest maturation.
  - 🐺 **Wolves (Predators)** hunt overpopulated rabbits while preserving a healthy minimum herd.
- **Random Environmental Events**: Weather mid-run **Toxic Leaks** (localized spills with hazard ripples) and **Heatwaves** (moisture drops that challenge your water network).
- **Roguelite Progression**: Biomass (`🧬`) and unlocked Research Lab protocols persist across retries and browser sessions via `localStorage`.

---

## 🗺️ Sectors & Procedural Soundtracks

Each sector generates a distinct map topology and switches to its own synthesized Web Audio soundtrack:

| Sector | Map Type | Soundtrack | Biodiversity Goal | Max Toxicity | Time Limit |
| --- | --- | --- | --- | --- | --- |
| **1. River Valley** | `river` | *Pastoral Valley* (C-Major flute & bass) | `3,500` | `≤ 15%` | `180s` |
| **2. Arid Wasteland** | `desert` | *Sunlit Dunes* (D-Phrygian plucked synth) | `4,500` | `≤ 10%` | `160s` |
| **3. Toxic Archipelago** | `marsh` | *Verdant Mire* (A-Minor crystalline marimba) | `5,500` | `≤ 5%` | `150s` |

---

## 🔬 3-Tier Research Lab

Earn Biomass (`🧬/s`) proportional to your biodiversity score and unlock persistent upgrades:

| Tier | Protocol | Cost | Effect |
| --- | --- | --- | --- |
| **Tier 1** | **High-Pressure Nozzle** | `45 🧬` | Scrubber cleans toxic waste 50% faster |
| **Tier 1** | **Wide-Angle Spray** | `110 🧬` | Increases scrubber brush radius by `+1` |
| **Tier 2** | **Reserve Tank** | `220 🧬` | Doubles maximum spray energy to `200` |
| **Tier 2** | **Solar Capacitor** | `380 🧬` | Spray energy recharges `3×` faster while resting |
| **Tier 3** | **Industrial Sprayer** | `650 🧬` | Expands brush radius by an additional `+2` tiles |
| **Tier 3** | **Bio-Seed Injection** | `950 🧬` | Scrubbing sprouts grass on purified and hydrated barren soil |

---

## ✨ Visual, Audio & UX Enhancements

- **Canvas "Game Feel"**: Live glowing brush-radius ring (scales with upgrades and flashes red when out of energy), pooled water mist & emerald purification particles, expanding event alert ripples, animated water shimmer, layered forest canopies, bubbling toxic sludge, and smooth animal movement interpolation.
- **Full Audio Suite**: Three per-map procedural BGM tracks, independent **BGM** and **SFX** mute toggles (saved in `localStorage`), plus synthesized SFX for scrubbing, tech purchases, random event alerts, low energy, victory, and game over.
- **Docked 3-Column HUD & Controls**: Non-overlapping desktop layout with a top control bar (**Pause/Resume**, **Restart Sector**, **BGM Mute**, **SFX Mute**, and two-click **Reset Save**), collapsible **Research Lab** and **Eco-Database** panels, and full **Pointer/Touch** support for mouse and touchscreens.

### Controls

| Input | Action |
| --- | --- |
| **Mouse / Touch Drag** | Scrub toxic waste & mist barren soil |
| **`Space` / `P`** | Pause / Resume simulation |
| **`M`** | Toggle BGM mute |
| **Top HUD Bar** | Pause, Restart Sector, BGM Mute, SFX Mute, Reset Save |

---

## 🛠️ Tech Stack

- **Frontend:** React 19 + TypeScript
- **Rendering:** HTML5 2D Canvas (procedural tiles, particles, smooth interpolation)
- **Audio:** Native Web Audio API (zero external audio asset files)
- **Persistence:** Browser `localStorage`
- **Build & Tooling:** Create React App (`react-scripts`)
- **Testing:** Jest + React Testing Library

---

## 🚀 Quick Start & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm

### Installation & Running Locally

```bash
# 1. Clone the repository
git clone https://github.com/Wafflez007/verdant-protocols.git
cd verdant-protocols

# 2. Install dependencies
npm install

# 3. Start the development server (http://localhost:3000)
npm start
```

### Scripts

```bash
# Run unit & UI test suite
npm test

# Run tests once in non-interactive CI mode
CI=true npm test -- --watchAll=false

# Build optimized production bundle to build/
npm run build
```

> **Windows tip:** If the project lives inside a folder path containing `&` (e.g., `Projects & Code`), `npm start` via `.cmd` shims may fail in `cmd.exe`. Run `react-scripts` directly with Node instead:
> ```powershell
> node .\node_modules\react-scripts\bin\react-scripts.js start
> ```

---

## 📁 Project Structure

```text
verdant-protocols/
├── public/
│   ├── index.html                  # HTML entry point
│   ├── manifest.json               # Web app manifest
│   └── robots.txt
├── src/
│   ├── components/                 # React UI components
│   │   ├── GameCanvas.tsx          # Pointer/touch input & rAF render loop
│   │   ├── StatusPanel.tsx         # System vitals, timer, fauna & mission goals
│   │   ├── TechTree.tsx            # 3-tier Research Lab & biomass display
│   │   ├── Legend.tsx              # Compact Eco-Database & Fauna field guide
│   │   ├── IntroductionModal.tsx   # Boot sequence & saved-profile banner
│   │   └── LevelCompleteModal.tsx  # Sector victory, game over & replay modal
│   │
│   ├── game/                       # Modular TypeScript simulation engine
│   │   ├── types.ts                # Core types (MapType, Biome, Tile, Animal, TechId)
│   │   ├── gameState.ts            # Central state hydrated from saved progress
│   │   ├── storage.ts              # Safe localStorage save/load/reset
│   │   ├── levels.ts               # 3 sector definitions & balanced goals
│   │   ├── grid.ts                 # Procedural river, desert & marsh generators
│   │   ├── simulation.ts           # Pause-aware tick loop, timer, events & biomass
│   │   ├── succession.ts           # Moisture diffusion & biome evolution rules
│   │   ├── neighbors.ts            # Fast unrolled 8-neighbor lookup
│   │   ├── scrubber.ts             # Delta-time scrubbing, hydration & Bio-Seed
│   │   ├── animalBehavior.ts       # Species-specific Rabbit, Bee & Wolf AI
│   │   ├── rewilding.ts            # Wildlife spawning & population caps
│   │   ├── research.ts             # 3-tier Tech Tree & upgrade purchases
│   │   ├── progression.ts          # Win checks, sector loading & reset helpers
│   │   ├── metrics.ts              # Pollution % & biodiversity scoring
│   │   ├── events.ts               # Toxic spill & heatwave event triggers
│   │   ├── particles.ts            # Pooled spray, purification & alert particles
│   │   ├── render.ts               # Procedural tiles, gliding animals & brush ring
│   │   ├── input.ts                # Canvas-to-grid pointer coordinate mapping
│   │   ├── audio.ts                # 3 per-map BGM tracks, mute routing & SFX
│   │   └── gameEngine.test.ts      # Engine unit tests (maps, scrubber, AI, saves)
│   │
│   ├── App.tsx                     # Top HUD bar, 3-column workspace & modals
│   ├── App.test.tsx                # UI lifecycle & pause smoke tests
│   ├── index.tsx                   # React entry point
│   └── index.css                   # Base styles
├── package.json
├── tsconfig.json
├── README.md
└── TO-DO.txt
```

---

Built with 💚 using React, TypeScript, HTML5 Canvas, and Web Audio.
