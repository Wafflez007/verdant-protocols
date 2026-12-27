import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import App from "./App";
import { gameState } from "./game/gameState";
import { isSimulationRunning, stopSimulation } from "./game/simulation";
import { resetAllProgress } from "./game/progression";

beforeEach(() => {
  window.localStorage.clear();
  stopSimulation();
  resetAllProgress();
  gameState.hasStarted = false;

  // Mock Canvas 2D context for jsdom
  jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    clearRect: jest.fn(),
    fillRect: jest.fn(),
    beginPath: jest.fn(),
    arc: jest.fn(),
    fill: jest.fn(),
    stroke: jest.fn(),
    fillText: jest.fn(),
    save: jest.fn(),
    restore: jest.fn(),
    setLineDash: jest.fn(),
    canvas: { width: 1024, height: 1024 },
  } as unknown as CanvasRenderingContext2D);
});

afterEach(() => {
  stopSimulation();
  jest.restoreAllMocks();
});

test("renders intro modal without starting simulation prematurely", () => {
  render(<App />);
  expect(screen.getByText(/VERDANT PROTOCOLS/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /INITIALIZE SIMULATION/i })).toBeInTheDocument();
  expect(gameState.hasStarted).toBe(false);
  expect(isSimulationRunning()).toBe(false);
});

test("starts simulation and reveals top HUD controls after clicking Initialize", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: /INITIALIZE SIMULATION/i }));

  expect(gameState.hasStarted).toBe(true);
  expect(isSimulationRunning()).toBe(true);
  expect(screen.getByText(/SECTOR 1\/3/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /PAUSE/i })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /BGM/i })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /SFX/i })).toBeInTheDocument();
});

test("toggles pause overlay when clicking Pause button", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: /INITIALIZE SIMULATION/i }));
  fireEvent.click(screen.getByRole("button", { name: /PAUSE/i }));

  expect(gameState.isPaused).toBe(true);
  expect(screen.getByText(/SIMULATION PAUSED/i)).toBeInTheDocument();
});
