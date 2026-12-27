import React, { useEffect, useState } from "react";
import { calculateMetrics, Metrics } from "../game/metrics";
import { gameState } from "../game/gameState";
import { getMaxEnergy } from "../game/research";
import { LEVELS } from "../game/levels";

export default function StatusPanel() {
  const [metrics, setMetrics] = useState<Metrics | null>(() => calculateMetrics());

  const maxEnergy = getMaxEnergy();
  const energyPercent = Math.min(100, (gameState.sprayEnergy / maxEnergy) * 100);
  const currentLevel = LEVELS[gameState.currentLevelIndex] || LEVELS[0];

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(calculateMetrics());
    }, 200);
    return () => clearInterval(interval);
  }, []);

  if (!metrics) return null;

  let statusMessage = "OPTIMAL";
  let statusColor = "#10b981";
  let isCritical = false;

  if (metrics.pollutionPercent > 75) {
    statusMessage = "CRITICAL";
    statusColor = "#ef4444";
    isCritical = true;
  } else if (metrics.pollutionPercent > 35) {
    statusMessage = "UNSTABLE";
    statusColor = "#f59e0b";
  }

  const bioGoal = currentLevel.goals.biodiversity;
  const pollGoal = currentLevel.goals.pollution;
  const bioProgress = Math.min(100, (metrics.biodiversityScore / bioGoal) * 100);
  const bioMet = metrics.biodiversityScore >= bioGoal;
  const pollMet = metrics.pollutionPercent <= pollGoal;

  let rabbits = 0;
  let bees = 0;
  let wolves = 0;
  for (const a of gameState.animals) {
    if (a.type === "herbivore") rabbits++;
    else if (a.type === "pollinator") bees++;
    else if (a.type === "carnivore") wolves++;
  }

  const activeEvent = gameState.activeEvent;

  return (
    <div style={styles.container}>
      <div style={styles.sectionHeader}>SYSTEM VITALS</div>

      {isCritical && <div style={styles.criticalOverlay} />}

      <div style={styles.vitalsRow}>
        <div style={styles.vitalBox}>
          <span style={styles.vitalLabel}>T-MINUS</span>
          <span
            style={{
              ...styles.vitalValue,
              color: gameState.timeRemaining < 30 ? "#ef4444" : "#f3f4f6",
            }}
          >
            {Math.floor(gameState.timeRemaining / 60)}:
            {(gameState.timeRemaining % 60).toString().padStart(2, "0")}
          </span>
        </div>

        <div style={{ ...styles.vitalBox, borderColor: statusColor }}>
          <span style={{ ...styles.vitalLabel, color: statusColor }}>INTEGRITY</span>
          <span style={{ ...styles.vitalValue, color: statusColor, fontSize: "0.85rem" }}>
            {statusMessage}
          </span>
        </div>
      </div>

      {/* ENERGY BAR */}
      <div style={styles.energyWrapper}>
        <div style={styles.barLabelRow}>
          <span>SCRUBBER ENERGY</span>
          <span>
            {Math.floor(gameState.sprayEnergy)}/{maxEnergy}
          </span>
        </div>
        <div style={styles.barTrack}>
          <div
            style={{
              ...styles.barFill,
              width: `${energyPercent}%`,
              backgroundColor: gameState.sprayEnergy < 20 ? "#ef4444" : "#38bdf8",
            }}
          />
        </div>
      </div>

      {/* FAUNA & INCOME SNAPSHOT */}
      <div style={styles.faunaRow}>
        <span title="Rabbits (Seed spreaders)">🐇 {rabbits}</span>
        <span title="Bees (Pollinators)">🐝 {bees}</span>
        <span title="Wolves (Predators)">🐺 {wolves}</span>
        <span style={styles.rateTag} title="Biomass income per second">
          +{gameState.biomassPerSecond} 🧬/s
        </span>
      </div>

      {activeEvent && (
        <div
          style={{
            ...styles.eventToast,
            backgroundColor: activeEvent.type === "toxic" ? "#7f1d1d" : "#78350f",
            borderColor: activeEvent.type === "toxic" ? "#ef4444" : "#f59e0b",
            color: activeEvent.type === "toxic" ? "#fca5a5" : "#fde68a",
          }}
        >
          {activeEvent.message}
        </div>
      )}

      <div style={styles.divider} />

      <div style={styles.sectionHeader}>MISSION: {currentLevel.name.toUpperCase()}</div>

      {/* BIODIVERSITY GOAL */}
      <div style={styles.goalContainer}>
        <div style={styles.goalInfo}>
          <span style={styles.goalTitle}>
            {bioMet ? "✓ " : ""}Biodiversity
          </span>
          <span style={{ ...styles.goalValue, color: bioMet ? "#10b981" : "#9ca3af" }}>
            {metrics.biodiversityScore} / {bioGoal}
          </span>
        </div>
        <div style={styles.barTrack}>
          <div
            style={{
              ...styles.barFill,
              width: `${bioProgress}%`,
              backgroundColor: bioMet ? "#10b981" : "#8b5cf6",
            }}
          />
        </div>
      </div>

      {/* POLLUTION GOAL */}
      <div style={styles.goalContainerLast}>
        <div style={styles.goalInfo}>
          <span style={styles.goalTitle}>
            {pollMet ? "✓ " : ""}Toxicity
          </span>
          <span
            style={{
              ...styles.goalValue,
              color: pollMet ? "#10b981" : "#ef4444",
            }}
          >
            {metrics.pollutionPercent}% (Target: ≤{pollGoal}%)
          </span>
        </div>
        <div style={styles.barTrack}>
          <div
            style={{
              ...styles.barFill,
              width: `${Math.min(100, metrics.pollutionPercent)}%`,
              backgroundColor: pollMet ? "#10b981" : "#ef4444",
            }}
          />
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    position: "relative",
    width: "100%",
    flexShrink: 0,
    backgroundColor: "rgba(17, 24, 39, 0.92)",
    backdropFilter: "blur(12px)",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#374151",
    borderRadius: "10px",
    padding: "13px 14px",
    fontFamily: "'Inter', system-ui, sans-serif",
    boxShadow: "0 10px 20px -3px rgba(0, 0, 0, 0.55)",
    boxSizing: "border-box",
  },
  criticalOverlay: {
    position: "absolute",
    inset: 0,
    borderRadius: "10px",
    border: "2px solid #ef4444",
    animation: "pulse-red 1s infinite",
    pointerEvents: "none",
  },
  sectionHeader: {
    fontSize: "0.62rem",
    textTransform: "uppercase",
    letterSpacing: "1.8px",
    color: "#9ca3af",
    marginBottom: "8px",
    fontWeight: "bold",
  },
  vitalsRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "8px",
    marginBottom: "10px",
  },
  vitalBox: {
    backgroundColor: "rgba(0,0,0,0.35)",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#374151",
    padding: "6px",
    borderRadius: "6px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  vitalLabel: {
    fontSize: "0.54rem",
    color: "#9ca3af",
    letterSpacing: "1px",
    marginBottom: "2px",
  },
  vitalValue: {
    fontFamily: "'Courier New', monospace",
    fontWeight: "bold",
    fontSize: "1rem",
  },
  energyWrapper: {
    marginBottom: "9px",
  },
  barLabelRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "0.66rem",
    color: "#d1d5db",
    marginBottom: "4px",
    fontWeight: "600",
  },
  barTrack: {
    height: "6px",
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: "3px",
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: "3px",
    transition: "width 0.25s ease-out, background-color 0.25s",
  },
  faunaRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    fontSize: "0.72rem",
    color: "#d1d5db",
    backgroundColor: "rgba(0,0,0,0.28)",
    padding: "5px 8px",
    borderRadius: "6px",
    border: "1px solid rgba(55, 65, 81, 0.7)",
  },
  rateTag: {
    color: "#34d399",
    fontWeight: "700",
    fontFamily: "'Courier New', monospace",
  },
  divider: {
    height: "1px",
    backgroundColor: "#374151",
    margin: "10px 0",
  },
  goalContainer: {
    marginBottom: "8px",
  },
  goalContainerLast: {
    marginBottom: 0,
  },
  goalInfo: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: "4px",
  },
  goalTitle: {
    fontSize: "0.73rem",
    color: "#e5e7eb",
    fontWeight: "600",
  },
  goalValue: {
    fontSize: "0.68rem",
    fontFamily: "'Courier New', monospace",
  },
  eventToast: {
    marginTop: "8px",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#ef4444",
    padding: "6px 8px",
    borderRadius: "6px",
    fontSize: "0.7rem",
    textAlign: "center",
    fontWeight: "bold",
    animation: "fade-in 0.25s ease-out",
  },
};
