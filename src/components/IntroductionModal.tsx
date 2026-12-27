import React from "react";
import { gameState } from "../game/gameState";

interface Props {
  onStart: () => void;
}

export default function IntroductionModal({ onStart }: Props) {
  const hasSavedUpgrades = gameState.unlockedTechs.length > 0 || gameState.biomass > 0;

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.topBar}>
          <div style={styles.dotRed} />
          <div style={styles.dotYellow} />
          <div style={styles.dotGreen} />
        </div>

        <div style={styles.header}>
          <h1 style={styles.title}>VERDANT PROTOCOLS</h1>
          <div style={styles.badge}>SYS.BOOT.SEQUENCE · 3 SECTORS</div>
        </div>

        <p style={styles.introText}>
          Welcome, Operator. The biosphere is collapsing across three sectors. Scrub the toxic
          sludge, nurture living ecosystems, and evolve your restoration tech before time runs out.
        </p>

        {hasSavedUpgrades && (
          <div style={styles.saveNotice}>
            💾 Saved profile loaded: <strong>{gameState.biomass} 🧬</strong> ·{" "}
            <strong>{gameState.unlockedTechs.length}</strong> protocol(s) online
          </div>
        )}

        <div style={styles.grid}>
          <InstructionCard
            icon="🧼"
            title="PURIFY"
            desc="Click & drag to scrub toxic waste and mist dry soil."
          />
          <InstructionCard
            icon="🌱"
            title="REGROW"
            desc="Water spreads moisture so forests and wildlife return."
          />
          <InstructionCard
            icon="🔬"
            title="EVOLVE"
            desc="Earn biomass to unlock persistent Research Lab upgrades."
          />
        </div>

        <button style={styles.button} onClick={onStart}>
          INITIALIZE SIMULATION
        </button>

        <div style={styles.footer}>
          Controls: Mouse / Touch Drag • Space to Pause • M to Mute Music
        </div>
      </div>
    </div>
  );
}

function InstructionCard({
  icon,
  title,
  desc,
}: {
  icon: string;
  title: string;
  desc: string;
}) {
  return (
    <div style={styles.card}>
      <div style={styles.cardIcon}>{icon}</div>
      <h3 style={styles.cardTitle}>{title}</h3>
      <p style={styles.cardDesc}>{desc}</p>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
    zIndex: 2000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backdropFilter: "blur(5px)",
  },
  modal: {
    width: "660px",
    maxWidth: "95vw",
    backgroundColor: "#111827",
    border: "1px solid #374151",
    borderRadius: "16px",
    padding: 0,
    boxShadow: "0 25px 50px -12px rgba(16, 185, 129, 0.25)",
    color: "#f3f4f6",
    fontFamily: "'Inter', sans-serif",
    overflow: "hidden",
  },
  topBar: {
    backgroundColor: "#1f2937",
    padding: "12px 20px",
    display: "flex",
    gap: "8px",
    borderBottom: "1px solid #374151",
  },
  dotRed: { width: 10, height: 10, borderRadius: "50%", background: "#ef4444" },
  dotYellow: { width: 10, height: 10, borderRadius: "50%", background: "#f59e0b" },
  dotGreen: { width: 10, height: 10, borderRadius: "50%", background: "#10b981" },
  header: {
    padding: "34px 40px 16px",
    textAlign: "center",
  },
  title: {
    fontSize: "2.3rem",
    fontWeight: "900",
    letterSpacing: "2px",
    margin: "0 0 10px 0",
    background: "linear-gradient(135deg, #fff 0%, #9ca3af 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  badge: {
    display: "inline-block",
    backgroundColor: "rgba(16, 185, 129, 0.1)",
    color: "#34d399",
    border: "1px solid #059669",
    padding: "4px 10px",
    borderRadius: "4px",
    fontSize: "0.7rem",
    fontFamily: "'Courier New', monospace",
    letterSpacing: "1px",
  },
  introText: {
    textAlign: "center",
    color: "#9ca3af",
    padding: "0 40px 20px",
    fontSize: "0.96rem",
    lineHeight: "1.5",
    margin: 0,
  },
  saveNotice: {
    margin: "0 40px 20px",
    padding: "8px 14px",
    borderRadius: "8px",
    backgroundColor: "rgba(16, 185, 129, 0.1)",
    border: "1px dashed #059669",
    color: "#a7f3d0",
    fontSize: "0.8rem",
    textAlign: "center",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "16px",
    padding: "0 40px 30px",
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.03)",
    border: "1px solid #374151",
    borderRadius: "12px",
    padding: "18px 14px",
    textAlign: "center",
  },
  cardIcon: {
    fontSize: "1.9rem",
    marginBottom: "8px",
  },
  cardTitle: {
    color: "#60a5fa",
    fontSize: "0.88rem",
    marginBottom: "6px",
    fontWeight: "bold",
    letterSpacing: "1px",
  },
  cardDesc: {
    fontSize: "0.78rem",
    color: "#d1d5db",
    lineHeight: "1.4",
    margin: 0,
  },
  button: {
    display: "block",
    width: "calc(100% - 80px)",
    margin: "0 auto 18px",
    backgroundColor: "#10b981",
    color: "#064e3b",
    border: "none",
    padding: "16px",
    fontSize: "1.05rem",
    fontWeight: "800",
    letterSpacing: "2px",
    borderRadius: "8px",
    cursor: "pointer",
    boxShadow: "0 0 20px rgba(16, 185, 129, 0.4)",
  },
  footer: {
    textAlign: "center",
    paddingBottom: "24px",
    fontSize: "0.75rem",
    color: "#6b7280",
  },
};
