import React, { useState, useEffect, useCallback } from "react";
import GameCanvas from "./components/GameCanvas";
import StatusPanel from "./components/StatusPanel";
import TechTree from "./components/TechTree";
import LevelCompleteModal from "./components/LevelCompleteModal";
import Legend from "./components/Legend";
import IntroductionModal from "./components/IntroductionModal";
import { gameState } from "./game/gameState";
import { LEVELS } from "./game/levels";
import { audioManager } from "./game/audio";
import { startSimulation, setPaused } from "./game/simulation";
import { restartCurrentLevel, resetAllProgress } from "./game/progression";

function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [showLevelModal, setShowLevelModal] = useState(false);
  const [modalLevelIndex, setModalLevelIndex] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPausedState] = useState(false);
  const [bgmMuted, setBgmMuted] = useState(() => audioManager.isBgmMuted());
  const [sfxMuted, setSfxMuted] = useState(() => audioManager.isSfxMuted());
  const [confirmReset, setConfirmReset] = useState(false);
  const [, setLevelSyncTick] = useState(0);

  const currentLevel = LEVELS[gameState.currentLevelIndex] || LEVELS[0];

  const handleTogglePause = useCallback(() => {
    if (showIntro || showLevelModal) return;
    const next = !gameState.isPaused;
    setPaused(next);
    setIsPausedState(next);
  }, [showIntro, showLevelModal]);

  const handleToggleBgm = useCallback(() => {
    const next = !audioManager.isBgmMuted();
    audioManager.setBgmMuted(next);
    setBgmMuted(next);
  }, []);

  const handleToggleSfx = useCallback(() => {
    const next = !audioManager.isSfxMuted();
    audioManager.setSfxMuted(next);
    setSfxMuted(next);
  }, []);

  const handleStartGame = () => {
    gameState.hasStarted = true;
    gameState.isPaused = false;
    setIsPausedState(false);
    setShowIntro(false);
    audioManager.init();
    audioManager.startAmbience(currentLevel.mapType);
    startSimulation();
  };

  const handleRestartLevel = () => {
    restartCurrentLevel();
    setIsPausedState(false);
    setIsGameOver(false);
    setShowLevelModal(false);
    setConfirmReset(false);
    startSimulation();
    setLevelSyncTick((t) => t + 1);
  };

  const handleResetSave = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    resetAllProgress();
    setConfirmReset(false);
    setIsPausedState(false);
    setIsGameOver(false);
    setShowLevelModal(false);
    startSimulation();
    setLevelSyncTick((t) => t + 1);
  };

  useEffect(() => {
    if (!confirmReset) return;
    const timer = window.setTimeout(() => setConfirmReset(false), 3000);
    return () => window.clearTimeout(timer);
  }, [confirmReset]);

  useEffect(() => {
    const handleLevelComplete = (e: Event) => {
      const detail = (e as CustomEvent).detail || {};
      if (detail.isGameOver) {
        setIsGameOver(true);
        setModalLevelIndex(
          typeof detail.currentLevelIndex === "number"
            ? detail.currentLevelIndex
            : gameState.currentLevelIndex
        );
        setShowLevelModal(true);
        return;
      }

      setIsGameOver(false);
      if (detail.hasNextLevel) {
        setModalLevelIndex(detail.nextLevelIndex);
      } else {
        setModalLevelIndex(-1);
      }
      setShowLevelModal(true);
    };

    window.addEventListener("level-complete", handleLevelComplete);
    return () => window.removeEventListener("level-complete", handleLevelComplete);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showIntro || showLevelModal) return;
      if (e.code === "Space" || e.key === "p" || e.key === "P") {
        e.preventDefault();
        handleTogglePause();
      } else if (e.key === "m" || e.key === "M") {
        handleToggleBgm();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showIntro, showLevelModal, handleTogglePause, handleToggleBgm]);

  const handleModalClose = () => {
    setShowLevelModal(false);
    setIsGameOver(false);
    setIsPausedState(false);
    setLevelSyncTick((t) => t + 1);
  };

  return (
    <div style={styles.appContainer}>
      <style>{`
        @keyframes pulse-red {
          0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
          70% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
          100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
        }
        @keyframes pulse-emerald {
          0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.6); }
          70% { box-shadow: 0 0 0 8px rgba(16, 185, 129, 0); }
          100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #1f2937; }
        ::-webkit-scrollbar-thumb { background: #374151; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: #4b5563; }
      `}</style>

      {/* AMBIENT BACKGROUND */}
      <div style={styles.backgroundLayer} />
      <div style={styles.scanlines} />
      <div style={styles.vignette} />

      {/* TOP HUD CONTROL BAR */}
      {!showIntro && (
        <header style={styles.topBar}>
          <div style={styles.brandGroup}>
            <div
              style={{
                ...styles.statusDot,
                backgroundColor: currentLevel.accentColor,
                boxShadow: `0 0 10px ${currentLevel.accentColor}`,
              }}
            />
            <h1 style={styles.title}>VERDANT PROTOCOLS</h1>
            <span
              style={{
                ...styles.sectorBadge,
                borderColor: currentLevel.accentColor,
                color: currentLevel.accentColor,
              }}
            >
              SECTOR {gameState.currentLevelIndex + 1}/{LEVELS.length} ·{" "}
              {currentLevel.name.toUpperCase()}
            </span>
          </div>

          <div style={styles.controlsGroup}>
            <button
              style={{ ...styles.hudBtn, ...(isPaused ? styles.hudBtnActive : {}) }}
              onClick={handleTogglePause}
              title="Pause or Resume Simulation (Space)"
            >
              {isPaused ? "▶ RESUME" : "⏸ PAUSE"}
            </button>

            <button
              style={styles.hudBtn}
              onClick={handleRestartLevel}
              title="Restart current sector (keeps upgrades)"
            >
              ↻ RESTART
            </button>

            <button
              style={{ ...styles.hudBtn, ...(bgmMuted ? styles.hudBtnMuted : {}) }}
              onClick={handleToggleBgm}
              title={`Toggle Music (M) — Track: ${currentLevel.themeLabel}`}
            >
              {bgmMuted ? "🔇 BGM" : "🎵 BGM"}
            </button>

            <button
              style={{ ...styles.hudBtn, ...(sfxMuted ? styles.hudBtnMuted : {}) }}
              onClick={handleToggleSfx}
              title="Toggle Sound Effects"
            >
              {sfxMuted ? "🔇 SFX" : "🔊 SFX"}
            </button>

            <button
              style={{ ...styles.hudBtn, ...(confirmReset ? styles.hudBtnDanger : {}) }}
              onClick={handleResetSave}
              title="Clear saved upgrades and restart from Sector 1"
            >
              {confirmReset ? "CONFIRM RESET?" : "🗑 RESET"}
            </button>
          </div>
        </header>
      )}

      {/* 3-COLUMN WORKSPACE: LEFT LAB | CENTER CANVAS | RIGHT VITALS & GUIDE */}
      <div style={styles.workspace}>
        {!showIntro && (
          <aside style={styles.leftColumn}>
            <TechTree />
          </aside>
        )}

        <main style={styles.centerColumn}>
          <div style={styles.canvasFrame}>
            <div
              style={{
                ...styles.corner,
                top: -1,
                left: -1,
                borderTop: `2px solid ${currentLevel.accentColor}`,
                borderLeft: `2px solid ${currentLevel.accentColor}`,
              }}
            />
            <div
              style={{
                ...styles.corner,
                top: -1,
                right: -1,
                borderTop: `2px solid ${currentLevel.accentColor}`,
                borderRight: `2px solid ${currentLevel.accentColor}`,
              }}
            />
            <div
              style={{
                ...styles.corner,
                bottom: -1,
                left: -1,
                borderBottom: `2px solid ${currentLevel.accentColor}`,
                borderLeft: `2px solid ${currentLevel.accentColor}`,
              }}
            />
            <div
              style={{
                ...styles.corner,
                bottom: -1,
                right: -1,
                borderBottom: `2px solid ${currentLevel.accentColor}`,
                borderRight: `2px solid ${currentLevel.accentColor}`,
              }}
            />

            <GameCanvas />

            {isPaused && !showIntro && !showLevelModal && (
              <div style={styles.pauseOverlay}>
                <div style={styles.pauseCard}>
                  <div style={styles.pauseBadge}>SYSTEM STANDBY</div>
                  <h2 style={styles.pauseTitle}>SIMULATION PAUSED</h2>
                  <p style={styles.pauseSub}>
                    Press <strong>Space</strong> or click Resume to continue restoration.
                  </p>
                  <div style={styles.pauseActions}>
                    <button style={styles.resumePrimaryBtn} onClick={handleTogglePause}>
                      ▶ RESUME
                    </button>
                    <button style={styles.restartSecondaryBtn} onClick={handleRestartLevel}>
                      ↻ RESTART SECTOR
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>

        {!showIntro && (
          <aside style={styles.rightColumn}>
            <StatusPanel />
            <Legend />
          </aside>
        )}
      </div>

      {/* MODALS */}
      {showIntro && <IntroductionModal onStart={handleStartGame} />}

      {showLevelModal && (
        <LevelCompleteModal
          nextLevelIndex={modalLevelIndex}
          isGameOver={isGameOver}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
}

export default App;

const styles: Record<string, React.CSSProperties> = {
  appContainer: {
    position: "relative",
    width: "100vw",
    height: "100vh",
    overflow: "hidden",
    backgroundColor: "#050505",
    color: "#f3f4f6",
    fontFamily: "'Inter', system-ui, sans-serif",
    display: "flex",
    flexDirection: "column",
  },
  backgroundLayer: {
    position: "absolute",
    inset: 0,
    background: "radial-gradient(circle at 50% 50%, #1f2937 0%, #030712 100%)",
    zIndex: 0,
  },
  scanlines: {
    position: "absolute",
    inset: 0,
    background:
      "linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.1) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.03), rgba(0, 255, 0, 0.01), rgba(0, 0, 255, 0.03))",
    backgroundSize: "100% 4px, 6px 100%",
    zIndex: 1,
    pointerEvents: "none",
  },
  vignette: {
    position: "absolute",
    inset: 0,
    background: "radial-gradient(circle, transparent 60%, rgba(0,0,0,0.8) 100%)",
    zIndex: 2,
    pointerEvents: "none",
  },
  topBar: {
    position: "relative",
    height: "56px",
    flexShrink: 0,
    padding: "0 20px",
    backgroundColor: "rgba(11, 17, 32, 0.9)",
    backdropFilter: "blur(12px)",
    borderBottom: "1px solid #1f2937",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    zIndex: 120,
    boxSizing: "border-box",
  },
  brandGroup: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    minWidth: 0,
  },
  statusDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    flexShrink: 0,
  },
  title: {
    fontSize: "0.95rem",
    fontWeight: "800",
    letterSpacing: "3px",
    margin: 0,
    color: "#f3f4f6",
    whiteSpace: "nowrap",
  },
  sectorBadge: {
    fontSize: "0.68rem",
    fontWeight: "700",
    letterSpacing: "1px",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#10b981",
    padding: "3px 8px",
    borderRadius: "999px",
    backgroundColor: "rgba(0,0,0,0.35)",
    whiteSpace: "nowrap",
  },
  controlsGroup: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap",
  },
  hudBtn: {
    backgroundColor: "rgba(31, 41, 55, 0.85)",
    color: "#e5e7eb",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#374151",
    borderRadius: "6px",
    padding: "6px 10px",
    fontSize: "0.72rem",
    fontWeight: "700",
    letterSpacing: "0.5px",
    cursor: "pointer",
    transition: "all 0.15s ease",
    whiteSpace: "nowrap",
  },
  hudBtnActive: {
    backgroundColor: "#10b981",
    color: "#064e3b",
    borderColor: "#34d399",
  },
  hudBtnMuted: {
    opacity: 0.55,
    borderColor: "#4b5563",
    color: "#9ca3af",
  },
  hudBtnDanger: {
    backgroundColor: "#991b1b",
    borderColor: "#ef4444",
    color: "#fee2e2",
  },
  workspace: {
    position: "relative",
    zIndex: 10,
    flex: 1,
    minHeight: 0,
    display: "flex",
    alignItems: "stretch",
    justifyContent: "space-between",
    gap: "16px",
    padding: "14px 18px",
    boxSizing: "border-box",
  },
  leftColumn: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-start",
    flexShrink: 0,
    minHeight: 0,
    zIndex: 90,
  },
  centerColumn: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  rightColumn: {
    width: "276px",
    flexShrink: 0,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    zIndex: 90,
  },
  canvasFrame: {
    position: "relative",
    boxShadow: "0 0 80px -20px rgba(16, 185, 129, 0.2)",
    border: "1px solid #374151",
    backgroundColor: "#000",
    padding: "4px",
    width: "min(100%, calc(100vh - 96px))",
    maxWidth: "calc(100vh - 96px)",
    maxHeight: "calc(100vh - 96px)",
    aspectRatio: "1 / 1",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    boxSizing: "border-box",
  },
  corner: {
    position: "absolute",
    width: "20px",
    height: "20px",
    zIndex: 20,
    pointerEvents: "none",
  },
  pauseOverlay: {
    position: "absolute",
    inset: 0,
    backgroundColor: "rgba(3, 7, 18, 0.78)",
    backdropFilter: "blur(6px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 30,
  },
  pauseCard: {
    backgroundColor: "#111827",
    border: "1px solid #374151",
    borderRadius: "12px",
    padding: "28px 32px",
    textAlign: "center",
    maxWidth: "340px",
    boxShadow: "0 20px 40px rgba(0,0,0,0.6)",
    animation: "fade-in 0.2s ease-out",
  },
  pauseBadge: {
    display: "inline-block",
    fontSize: "0.65rem",
    letterSpacing: "1.5px",
    color: "#34d399",
    backgroundColor: "rgba(16,185,129,0.12)",
    border: "1px solid #059669",
    padding: "3px 8px",
    borderRadius: "4px",
    marginBottom: "10px",
    fontWeight: "bold",
  },
  pauseTitle: {
    margin: "0 0 8px 0",
    fontSize: "1.35rem",
    letterSpacing: "2px",
    color: "#f9fafb",
  },
  pauseSub: {
    margin: "0 0 20px 0",
    fontSize: "0.85rem",
    color: "#9ca3af",
    lineHeight: "1.4",
  },
  pauseActions: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  resumePrimaryBtn: {
    backgroundColor: "#10b981",
    color: "#064e3b",
    border: "none",
    padding: "12px 16px",
    borderRadius: "8px",
    fontWeight: "800",
    fontSize: "0.9rem",
    letterSpacing: "1px",
    cursor: "pointer",
  },
  restartSecondaryBtn: {
    backgroundColor: "transparent",
    color: "#d1d5db",
    border: "1px solid #4b5563",
    padding: "10px 16px",
    borderRadius: "8px",
    fontWeight: "700",
    fontSize: "0.8rem",
    letterSpacing: "1px",
    cursor: "pointer",
  },
};
