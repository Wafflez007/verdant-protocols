// game/storage.ts
import { TechId } from "./types";

const STORAGE_KEY = "verdant_protocols_save_v1";

export interface SavedProgress {
  biomass: number;
  unlockedTechs: TechId[];
  bgmMuted: boolean;
  sfxMuted: boolean;
}

const VALID_TECH_IDS: TechId[] = [
  "efficiency_1",
  "radius_1",
  "radius_2",
  "regen_1",
  "capacity_1",
  "seeding_1",
];

const DEFAULT_PROGRESS: SavedProgress = {
  biomass: 0,
  unlockedTechs: [],
  bgmMuted: false,
  sfxMuted: false,
};

export function loadSavedProgress(): SavedProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS, unlockedTechs: [] };

    const parsed = JSON.parse(raw);
    const biomass =
      typeof parsed.biomass === "number" && Number.isFinite(parsed.biomass) && parsed.biomass >= 0
        ? Math.floor(parsed.biomass)
        : 0;

    const unlockedTechs: TechId[] = Array.isArray(parsed.unlockedTechs)
      ? parsed.unlockedTechs.filter((id: unknown): id is TechId =>
          typeof id === "string" && VALID_TECH_IDS.includes(id as TechId)
        )
      : [];

    return {
      biomass,
      unlockedTechs: Array.from(new Set(unlockedTechs)),
      bgmMuted: Boolean(parsed.bgmMuted),
      sfxMuted: Boolean(parsed.sfxMuted),
    };
  } catch {
    return { ...DEFAULT_PROGRESS, unlockedTechs: [] };
  }
}

export function saveProgress(partial: Partial<SavedProgress>): void {
  try {
    const current = loadSavedProgress();
    const next: SavedProgress = {
      biomass: partial.biomass !== undefined ? Math.max(0, Math.floor(partial.biomass)) : current.biomass,
      unlockedTechs: partial.unlockedTechs !== undefined ? Array.from(new Set(partial.unlockedTechs)) : current.unlockedTechs,
      bgmMuted: partial.bgmMuted !== undefined ? partial.bgmMuted : current.bgmMuted,
      sfxMuted: partial.sfxMuted !== undefined ? partial.sfxMuted : current.sfxMuted,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors (e.g., private browsing quota)
  }
}

export function resetSavedProgress(): void {
  try {
    const current = loadSavedProgress();
    // Preserve audio mute preferences when resetting gameplay progress
    const resetData: SavedProgress = {
      biomass: 0,
      unlockedTechs: [],
      bgmMuted: current.bgmMuted,
      sfxMuted: current.sfxMuted,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(resetData));
  } catch {
    // Ignore storage errors
  }
}
