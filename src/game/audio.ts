// game/audio.ts
import { MapType, RandomEventType } from "./types";
import { loadSavedProgress, saveProgress } from "./storage";

type MelodyStep = [number, number]; // [frequencyHz (0 = rest), beats]

interface TrackDefinition {
  tempo: number;
  leadType: OscillatorType;
  bassType: OscillatorType;
  bassNotes: [number, number];
  leadVolume: number;
  bassVolume: number;
  pluckyLead: boolean;
  melody: MelodyStep[];
}

const TRACKS: Record<MapType, TrackDefinition> = {
  // MAP 1: RIVER VALLEY — Cheerful C-Major pastoral flute
  river: {
    tempo: 120,
    leadType: "triangle",
    bassType: "triangle",
    bassNotes: [130.81, 98.0], // C3 / G2
    leadVolume: 0.14,
    bassVolume: 0.09,
    pluckyLead: false,
    melody: [
      [523.25, 0.5], [659.25, 0.5], [783.99, 1],
      [523.25, 0.5], [659.25, 0.5], [783.99, 1],
      [880.0, 0.5], [783.99, 0.5], [698.46, 0.5], [659.25, 0.5],
      [587.33, 2],

      [523.25, 1], [392.0, 0.5], [523.25, 0.5],
      [659.25, 1], [523.25, 1],
      [587.33, 0.5], [659.25, 0.5], [698.46, 1],
      [659.25, 0.5], [587.33, 0.5], [523.25, 1],

      [392.0, 1], [523.25, 1],
      [659.25, 1.5], [783.99, 0.5],
      [880.0, 1], [783.99, 1],
      [587.33, 2],

      [523.25, 1], [659.25, 1],
      [783.99, 1], [1046.5, 1],
      [880.0, 0.5], [1046.5, 0.5], [880.0, 1],
      [783.99, 2],
      [0, 1],
    ],
  },

  // MAP 2: ARID WASTELAND — Warm D-Phrygian desert dunes motif
  desert: {
    tempo: 96,
    leadType: "sawtooth",
    bassType: "sine",
    bassNotes: [146.83, 110.0], // D3 / A2
    leadVolume: 0.08,
    bassVolume: 0.13,
    pluckyLead: true,
    melody: [
      [587.33, 1], [622.25, 0.5], [587.33, 0.5], [440.0, 1], [0, 0.5], [587.33, 0.5],
      [698.46, 1], [622.25, 0.5], [587.33, 0.5], [523.25, 1.5], [440.0, 0.5],

      [587.33, 0.5], [622.25, 0.5], [783.99, 1], [698.46, 0.5], [622.25, 0.5], [587.33, 1],
      [622.25, 0.5], [587.33, 0.5], [440.0, 1], [392.0, 1], [440.0, 1],

      [587.33, 1.5], [622.25, 0.5], [880.0, 1], [783.99, 1],
      [698.46, 0.5], [622.25, 0.5], [587.33, 2],
      [0, 1],
    ],
  },

  // MAP 3: TOXIC ARCHIPELAGO — Atmospheric A-Minor crystalline marsh
  marsh: {
    tempo: 108,
    leadType: "sine",
    bassType: "triangle",
    bassNotes: [110.0, 82.41], // A2 / E2
    leadVolume: 0.15,
    bassVolume: 0.11,
    pluckyLead: true,
    melody: [
      [440.0, 0.5], [523.25, 0.5], [659.25, 1], [587.33, 0.5], [523.25, 0.5], [493.88, 1],
      [440.0, 0.5], [659.25, 0.5], [783.99, 1], [659.25, 1], [0, 1],

      [523.25, 0.5], [587.33, 0.5], [659.25, 0.5], [880.0, 1.5], [783.99, 0.5], [659.25, 0.5],
      [587.33, 1], [523.25, 0.5], [493.88, 0.5], [440.0, 2],

      [329.63, 0.5], [440.0, 0.5], [523.25, 0.5], [659.25, 0.5], [783.99, 1], [659.25, 1],
      [587.33, 0.5], [523.25, 0.5], [493.88, 1], [440.0, 1.5], [0, 0.5],
    ],
  },
};

class SoundManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private bgmMuted: boolean = false;
  private sfxMuted: boolean = false;

  // --- SPRAYER STATE ---
  private scrubOsc: OscillatorNode | null = null;
  private scrubGain: GainNode | null = null;
  private scrubLfo: OscillatorNode | null = null;
  private isScrubbingPlaying: boolean = false;
  private lastEmptySoundTime: number = 0;

  // --- MUSIC STATE ---
  private currentTrack: MapType = "river";
  private nextNoteTime: number = 0;
  private isMusicPlaying: boolean = false;
  private melodyTimeout: number | null = null;
  private noteIndex = 0;

  constructor() {
    const saved = loadSavedProgress();
    this.bgmMuted = saved.bgmMuted;
    this.sfxMuted = saved.sfxMuted;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    this.ctx = new AudioContextClass();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.35;
    this.masterGain.connect(this.ctx.destination);

    this.bgmGain = this.ctx.createGain();
    this.bgmGain.gain.value = this.bgmMuted ? 0 : 1;
    this.bgmGain.connect(this.masterGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = this.sfxMuted ? 0 : 1;
    this.sfxGain.connect(this.masterGain);
  }

  // --- MUTE CONTROLS ---
  isBgmMuted(): boolean {
    return this.bgmMuted;
  }

  isSfxMuted(): boolean {
    return this.sfxMuted;
  }

  setBgmMuted(muted: boolean) {
    this.bgmMuted = muted;
    saveProgress({ bgmMuted: muted });
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.03);
    }
  }

  setSfxMuted(muted: boolean) {
    this.sfxMuted = muted;
    saveProgress({ sfxMuted: muted });
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.03);
    }
    if (muted) {
      this.stopScrubSound();
    }
  }

  // --- PER-MAP SOUNDTRACK ---
  setTrack(mapType: MapType) {
    if (this.currentTrack === mapType && this.isMusicPlaying) return;
    this.currentTrack = mapType;
    this.noteIndex = 0;
    if (this.ctx && this.isMusicPlaying) {
      this.nextNoteTime = this.ctx.currentTime + 0.15;
    }
  }

  startAmbience(mapType?: MapType) {
    if (mapType) {
      this.currentTrack = mapType;
      this.noteIndex = 0;
    }
    if (!this.ctx) this.init();
    if (!this.ctx) return;

    if (this.isMusicPlaying) return;
    this.isMusicPlaying = true;
    this.nextNoteTime = this.ctx.currentTime + 0.1;
    this.scheduler();
  }

  stopAmbience() {
    this.isMusicPlaying = false;
    if (this.melodyTimeout !== null) {
      window.clearTimeout(this.melodyTimeout);
      this.melodyTimeout = null;
    }
  }

  private scheduler() {
    if (!this.ctx || !this.isMusicPlaying) return;

    // Catch up if tab was backgrounded
    if (this.nextNoteTime < this.ctx.currentTime - 0.5) {
      this.nextNoteTime = this.ctx.currentTime + 0.05;
    }

    while (this.nextNoteTime < this.ctx.currentTime + 0.12) {
      this.playStep();
    }

    this.melodyTimeout = window.setTimeout(() => this.scheduler(), 25);
  }

  private playStep() {
    if (!this.ctx || !this.bgmGain) return;

    const track = TRACKS[this.currentTrack];
    const [freq, beats] = track.melody[this.noteIndex % track.melody.length];
    const duration = (60 / track.tempo) * beats;

    // --- VOICE 1: LEAD ---
    if (freq > 0) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = track.leadType;
      osc.frequency.value = freq;

      let outputNode: AudioNode = osc;
      if (track.leadType === "sawtooth") {
        // Warm low-pass filter so desert sawtooth sounds like a plucked oud/synth
        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1400, this.nextNoteTime);
        filter.frequency.exponentialRampToValueAtTime(500, this.nextNoteTime + duration);
        osc.connect(filter);
        outputNode = filter;
      }

      if (track.pluckyLead) {
        gain.gain.setValueAtTime(0.001, this.nextNoteTime);
        gain.gain.linearRampToValueAtTime(track.leadVolume, this.nextNoteTime + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, this.nextNoteTime + duration);
      } else {
        gain.gain.setValueAtTime(0.001, this.nextNoteTime);
        gain.gain.linearRampToValueAtTime(track.leadVolume, this.nextNoteTime + 0.04);
        gain.gain.setValueAtTime(track.leadVolume, Math.max(this.nextNoteTime + 0.04, this.nextNoteTime + duration - 0.05));
        gain.gain.linearRampToValueAtTime(0.001, this.nextNoteTime + duration);
      }

      outputNode.connect(gain);
      gain.connect(this.bgmGain);

      osc.start(this.nextNoteTime);
      osc.stop(this.nextNoteTime + duration + 0.02);
    }

    // --- VOICE 2: BASS ---
    if (this.noteIndex % 2 === 0) {
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      bassOsc.type = track.bassType;
      bassOsc.frequency.value =
        this.noteIndex % 4 === 0 ? track.bassNotes[0] : track.bassNotes[1];

      const bassDuration = this.currentTrack === "desert" ? 0.45 : 0.22;
      bassGain.gain.setValueAtTime(track.bassVolume, this.nextNoteTime);
      bassGain.gain.exponentialRampToValueAtTime(0.001, this.nextNoteTime + bassDuration);

      bassOsc.connect(bassGain);
      bassGain.connect(this.bgmGain);
      bassOsc.start(this.nextNoteTime);
      bassOsc.stop(this.nextNoteTime + bassDuration + 0.02);
    }

    this.noteIndex = (this.noteIndex + 1) % track.melody.length;
    this.nextNoteTime += duration;
  }

  // --- SFX: BUBBLE STREAM SCRUBBER ---
  startScrubSound() {
    if (this.sfxMuted) return;
    if (!this.ctx) this.init();
    if (!this.ctx || !this.sfxGain || this.isScrubbingPlaying) return;

    this.isScrubbingPlaying = true;
    const now = this.ctx.currentTime;

    this.scrubOsc = this.ctx.createOscillator();
    this.scrubOsc.type = "sine";
    this.scrubOsc.frequency.setValueAtTime(400, now);

    this.scrubLfo = this.ctx.createOscillator();
    this.scrubLfo.type = "sine";
    this.scrubLfo.frequency.value = 15;

    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 100;
    this.scrubLfo.connect(lfoGain);
    lfoGain.connect(this.scrubOsc.frequency);

    this.scrubGain = this.ctx.createGain();
    this.scrubGain.gain.setValueAtTime(0, now);
    this.scrubGain.gain.linearRampToValueAtTime(0.14, now + 0.08);

    this.scrubOsc.connect(this.scrubGain);
    this.scrubGain.connect(this.sfxGain);

    this.scrubOsc.start(now);
    this.scrubLfo.start(now);
  }

  stopScrubSound() {
    if (!this.isScrubbingPlaying) return;
    this.isScrubbingPlaying = false;

    const osc = this.scrubOsc;
    const lfo = this.scrubLfo;
    const gain = this.scrubGain;

    this.scrubOsc = null;
    this.scrubLfo = null;
    this.scrubGain = null;

    if (!this.ctx || !osc) return;
    const now = this.ctx.currentTime;

    try {
      gain?.gain.cancelScheduledValues(now);
      gain?.gain.setValueAtTime(gain.gain.value, now);
      gain?.gain.linearRampToValueAtTime(0, now + 0.1);
      osc.stop(now + 0.12);
      lfo?.stop(now + 0.12);
    } catch {
      // Ignore already-stopped nodes
    }
  }

  // --- SFX: LOW / EMPTY ENERGY CLICK ---
  playEmptyEnergySound() {
    if (this.sfxMuted) return;
    const nowMs = Date.now();
    if (nowMs - this.lastEmptySoundTime < 350) return;
    this.lastEmptySoundTime = nowMs;

    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.08);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  // --- SFX: TECH PURCHASE CHIME ---
  playTechBuySound() {
    if (this.sfxMuted) return;
    if (!this.ctx) this.init();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    [587.33, 880.0, 1174.66].forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;

      const t = now + i * 0.06;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.25);
    });
  }

  // --- SFX: RANDOM EVENT ALERT ---
  playEventSound(type: RandomEventType) {
    if (this.sfxMuted) return;
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    const freqs = type === "toxic" ? [440, 330, 440] : [523.25, 493.88];
    freqs.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = type === "toxic" ? "sawtooth" : "sine";
      osc.frequency.value = freq;

      const t = now + i * 0.12;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.16);
    });
  }

  // --- SFX: VICTORY CHIME ---
  playWinSound() {
    if (this.sfxMuted) return;
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;

      const t = now + i * 0.1;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.2, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);

      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.6);
    });
  }

  // --- SFX: GAME OVER TONE ---
  playGameOverSound() {
    if (this.sfxMuted) return;
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    [392.0, 349.23, 311.13, 261.63].forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;

      const t = now + i * 0.16;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }
}

export const audioManager = new SoundManager();
