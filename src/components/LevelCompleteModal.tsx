import React from "react";
import { LEVELS } from "../game/levels";
import { loadLevel, resetAllProgress } from "../game/progression";
import { startSimulation } from "../game/simulation";
import { gameState } from "../game/gameState";

interface Props {
  nextLevelIndex: number;
  onClose: () => void;
  isGameOver?: boolean;
}

export default function LevelCompleteModal({ nextLevelIndex, onClose, isGameOver }: Props) {
  const nextLevel = nextLevelIndex >= 0 ? LEVELS[nextLevelIndex] : undefined;
  const isFinalWin = !isGameOver && !nextLevel;

  const handlePrimary = () => {
    if (isGameOver) {
      // Retry current sector while preserving unlocked upgrades & biomass
      loadLevel(nextLevelIndex >= 0 ? nextLevelIndex : gameState.currentLevelIndex);
      startSimulation();
      onClose();
    } else if (isFinalWin) {
      // Replay from Sector 1 keeping unlocked upgrades
      loadLevel(0);
      startSimulation();
      onClose();
    } else {
      // Advance to next sector
      loadLevel(nextLevelIndex);
      startSimulation();
      onClose();
    }
  };

  const handleFreshReset = () => {
    resetAllProgress();
    startSimulation();
    onClose();
  };

  if (isGameOver) {
    return (
      <div style={styles.overlay}>
        <div style={{ ...styles.modal, borderColor: "#ef4444" }}>
          <div style={styles.header}>
            <h2 style={{ ...styles.title, color: "#ef4444" }}>MISSION FAILED</h2>
            <div style={{ ...styles.line, backgroundColor: "#ef4444" }} />
          </div>
          <div style={styles.content}>
            <p style={styles.message}>
              Time limit exceeded. Ecological collapse imminent.
              <br />
              <span style={{ color: "#34d399" }}>
                Your {gameState.biomass} 🧬 biomass and unlocked protocols are preserved!
              </span>
            </p>
          </div>
          <button
            style={{ ...styles.button, backgroundColor: "#ef4444", boxShadow: "0 0 15px rgba(239, 68, 68, 0.45)" }}
            onClick={handlePrimary}
          >
            RETRY SECTOR
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <h2 style={styles.title}>
            {isFinalWin ? "PLANET RESTORED" : "SECTOR SECURED"}
          </h2>
          <div style={styles.line} />
        </div>

        <div style={styles.content}>
          <p style={styles.message}>
            {isFinalWin
              ? "All three sectors stabilized. Biosphere equilibrium achieved!"
              : "Ecological integrity stabilized. Biomass synthesis optimal."}
          </p>

          {!isFinalWin && nextLevel && (
            <div style={styles.nextMissionBox}>
              <span style={styles.label}>INCOMING TRANSMISSION...</span>
              <h3 style={styles.missionTitle}>
                Next Sector: {nextLevel.name}
              </h3>
              <p style={styles.missionDesc}>{nextLevel.description}</p>
              <div style={styles.goalPreview}>
                Target: {nextLevel.goals.biodiversity} Biodiversity · ≤{nextLevel.goals.pollution}% Toxicity · {nextLevel.timeLimit}s
              </div>
            </div>
          )}
        </div>

        <button style={styles.button} onClick={handlePrimary}>
          {isFinalWin ? "PLAY AGAIN (KEEP UPGRADES)" : "INITIATE TRANSPORT_"}
        </button>

        {isFinalWin && (
          <button style={styles.secondaryButton} onClick={handleFreshReset}>
            NEW GAME (RESET SAVE)
          </button>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    backgroundColor: "rgba(0, 0, 0, 0.85)",
    backdropFilter: "blur(5px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  },
  modal: {
    width: "460px",
    maxWidth: "92vw",
    backgroundColor: "#111827",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#374151",
    borderRadius: "12px",
    padding: "32px",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.55)",
    textAlign: "center",
    color: "#f3f4f6",
    fontFamily: "'Inter', sans-serif",
    position: "relative",
    overflow: "hidden",
    animation: "fade-in 0.25s ease-out",
  },
  header: {
    marginBottom: "22px",
  },
  title: {
    margin: 0,
    fontSize: "1.75rem",
    fontWeight: "900",
    letterSpacing: "3px",
    color: "#10b981",
    textShadow: "0 0 20px rgba(16, 185, 129, 0.4)",
  },
  line: {
    width: "60px",
    height: "4px",
    backgroundColor: "#10b981",
    margin: "12px auto 0",
    borderRadius: "2px",
  },
  content: {
    marginBottom: "26px",
  },
  message: {
    color: "#9ca3af",
    fontSize: "0.95rem",
    lineHeight: "1.55",
    marginBottom: "20px",
  },
  nextMissionBox: {
    backgroundColor: "rgba(31, 41, 55, 0.55)",
    border: "1px dashed #4b5563",
    padding: "16px",
    borderRadius: "8px",
    textAlign: "left",
  },
  label: {
    fontSize: "0.68rem",
    color: "#60a5fa",
    fontWeight: "bold",
    letterSpacing: "1px",
    display: "block",
    marginBottom: "4px",
  },
  missionTitle: {
    margin: "0 0 4px 0",
    fontSize: "1.08rem",
    color: "#e5e7eb",
  },
  missionDesc: {
    margin: "0 0 10px 0",
    fontSize: "0.84rem",
    color: "#9ca3af",
    fontStyle: "italic",
  },
  goalPreview: {
    fontSize: "0.72rem",
    color: "#34d399",
    fontFamily: "'Courier New', monospace",
    paddingTop: "8px",
    borderTop: "1px solid rgba(75, 85, 99, 0.5)",
  },
  button: {
    backgroundColor: "#2563eb",
    color: "white",
    border: "none",
    padding: "14px 24px",
    fontSize: "0.95rem",
    fontWeight: "bold",
    letterSpacing: "1px",
    borderRadius: "6px",
    cursor: "pointer",
    width: "100%",
    boxShadow: "0 0 15px rgba(59, 130, 246, 0.45)",
  },
  secondaryButton: {
    marginTop: "10px",
    backgroundColor: "transparent",
    color: "#9ca3af",
    border: "1px solid #4b5563",
    padding: "11px 20px",
    fontSize: "0.82rem",
    fontWeight: "bold",
    letterSpacing: "1px",
    borderRadius: "6px",
    cursor: "pointer",
    width: "100%",
  },
};
