import React, { useEffect, useState } from "react";
import { gameState } from "../game/gameState";
import { TECH_TREE, purchaseTech, hasTech } from "../game/research";

const TIER_COLORS: Record<1 | 2 | 3, string> = {
  1: "#60a5fa",
  2: "#a78bfa",
  3: "#fbbf24",
};

export default function TechTree() {
  const [isOpen, setIsOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );
  const [, setTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 350);
    return () => clearInterval(interval);
  }, []);

  const totalUpgrades = TECH_TREE.length;
  const unlockedUpgrades = TECH_TREE.filter((t) => hasTech(t.id)).length;
  const progressPercent = (unlockedUpgrades / totalUpgrades) * 100;
  const hasAffordableTech = TECH_TREE.some(
    (t) => !hasTech(t.id) && gameState.biomass >= t.cost
  );

  const handleBuy = (id: (typeof TECH_TREE)[number]["id"]) => {
    if (purchaseTech(id)) {
      setTick((t) => t + 1);
    }
  };

  if (!isOpen) {
    return (
      <button
        style={{
          ...styles.minimizedBtn,
          borderColor: hasAffordableTech ? "#10b981" : "#374151",
          animation: hasAffordableTech ? "pulse-emerald 1.8s infinite" : "none",
        }}
        onClick={() => setIsOpen(true)}
        title="Open Research Lab"
      >
        <div style={styles.iconCircle}>🧬</div>
        <div style={styles.minimizedInfo}>
          <span style={styles.miniLabel}>
            {hasAffordableTech ? "UPGRADE READY" : "RESEARCH LAB"}
          </span>
          <span style={styles.miniValue}>
            {gameState.biomass} Bio · {unlockedUpgrades}/{totalUpgrades}
          </span>
        </div>
        <div style={styles.miniProgress}>
          <div style={{ ...styles.miniBar, width: `${progressPercent}%` }} />
        </div>
      </button>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h3 style={styles.title}>RESEARCH LAB</h3>
          <span style={styles.subtitle}>
            {unlockedUpgrades}/{totalUpgrades} PROTOCOLS ONLINE
          </span>
        </div>
        <button style={styles.closeBtn} onClick={() => setIsOpen(false)} title="Minimize">
          ×
        </button>
      </div>

      <div style={styles.currencyDisplay}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <span style={{ fontSize: "1.25rem", marginRight: "8px" }}>🧬</span>
          <span style={{ fontSize: "1.15rem", fontWeight: "bold", color: "#10b981" }}>
            {gameState.biomass}
          </span>
          <span style={{ fontSize: "0.7rem", color: "#9ca3af", marginLeft: "6px" }}>
            BIOMASS
          </span>
        </div>
        <span style={styles.incomePill}>+{gameState.biomassPerSecond}/s</span>
      </div>

      <div style={styles.list}>
        {TECH_TREE.map((tech) => {
          const isUnlocked = hasTech(tech.id);
          const canAfford = gameState.biomass >= tech.cost;

          return (
            <div
              key={tech.id}
              style={{
                ...styles.card,
                opacity: isUnlocked ? 0.6 : 1,
                borderColor: isUnlocked ? "#10b981" : canAfford ? "#3b82f6" : "#374151",
                backgroundColor: isUnlocked
                  ? "rgba(16, 185, 129, 0.1)"
                  : canAfford
                  ? "rgba(37, 99, 235, 0.12)"
                  : "rgba(0,0,0,0.3)",
              }}
            >
              <div style={styles.cardHeader}>
                <div style={styles.nameCol}>
                  <span style={{ ...styles.tierTag, color: TIER_COLORS[tech.tier] }}>
                    TIER {tech.tier}
                  </span>
                  <span style={styles.techName}>{tech.name}</span>
                </div>
                {isUnlocked ? (
                  <span style={styles.ownedTag}>ACTIVE</span>
                ) : (
                  <button
                    style={{
                      ...styles.buyButton,
                      backgroundColor: canAfford ? "#2563eb" : "#374151",
                      cursor: canAfford ? "pointer" : "not-allowed",
                      color: canAfford ? "white" : "#9ca3af",
                    }}
                    onClick={() => handleBuy(tech.id)}
                    disabled={!canAfford}
                  >
                    {tech.cost} 🧬
                  </button>
                )}
              </div>
              <p style={styles.desc}>{tech.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  minimizedBtn: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    backgroundColor: "rgba(17, 24, 39, 0.9)",
    backdropFilter: "blur(8px)",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#374151",
    padding: "9px 15px",
    borderRadius: "30px",
    cursor: "pointer",
    color: "#f3f4f6",
    transition: "all 0.2s",
    boxShadow: "0 4px 10px rgba(0, 0, 0, 0.35)",
    textAlign: "left",
  },
  iconCircle: {
    width: "30px",
    height: "30px",
    backgroundColor: "rgba(59, 130, 246, 0.2)",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.1rem",
  },
  minimizedInfo: {
    display: "flex",
    flexDirection: "column",
  },
  miniLabel: {
    fontSize: "0.58rem",
    color: "#9ca3af",
    fontWeight: "bold",
    letterSpacing: "1px",
  },
  miniValue: {
    fontSize: "0.82rem",
    fontWeight: "bold",
    color: "#10b981",
  },
  miniProgress: {
    position: "absolute",
    bottom: "-2px",
    left: "18px",
    right: "18px",
    height: "2px",
    backgroundColor: "#374151",
    borderRadius: "2px",
    overflow: "hidden",
  },
  miniBar: {
    height: "100%",
    backgroundColor: "#3b82f6",
  },
  container: {
    width: "276px",
    maxHeight: "100%",
    backgroundColor: "rgba(17, 24, 39, 0.94)",
    backdropFilter: "blur(16px)",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#4b5563",
    borderRadius: "12px",
    padding: "14px",
    color: "#f3f4f6",
    fontFamily: "'Inter', sans-serif",
    boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.55)",
    display: "flex",
    flexDirection: "column",
    animation: "fade-in 0.2s ease-out",
    boxSizing: "border-box",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "10px",
    borderBottom: "1px solid #374151",
    paddingBottom: "8px",
  },
  title: {
    margin: 0,
    fontSize: "0.95rem",
    fontWeight: "800",
    letterSpacing: "1px",
    color: "#60a5fa",
  },
  subtitle: {
    fontSize: "0.58rem",
    color: "#9ca3af",
    marginTop: "3px",
    display: "block",
  },
  closeBtn: {
    background: "none",
    border: "none",
    color: "#9ca3af",
    fontSize: "1.4rem",
    lineHeight: "1",
    cursor: "pointer",
    padding: "0 4px",
  },
  currencyDisplay: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "10px",
    backgroundColor: "rgba(16, 185, 129, 0.1)",
    padding: "8px 10px",
    borderRadius: "8px",
    borderWidth: "1px",
    borderStyle: "dashed",
    borderColor: "#059669",
  },
  incomePill: {
    fontSize: "0.72rem",
    fontWeight: "700",
    color: "#34d399",
    fontFamily: "'Courier New', monospace",
    backgroundColor: "rgba(0,0,0,0.35)",
    padding: "3px 7px",
    borderRadius: "999px",
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    overflowY: "auto",
    paddingRight: "4px",
  },
  card: {
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#374151",
    borderRadius: "8px",
    padding: "9px 10px",
    transition: "all 0.2s",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "8px",
    marginBottom: "4px",
  },
  nameCol: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
  },
  tierTag: {
    fontSize: "0.54rem",
    fontWeight: "800",
    letterSpacing: "1px",
  },
  techName: {
    fontSize: "0.8rem",
    fontWeight: "bold",
    color: "#e5e7eb",
  },
  desc: {
    margin: 0,
    fontSize: "0.7rem",
    color: "#9ca3af",
    lineHeight: "1.32",
  },
  buyButton: {
    border: "none",
    borderRadius: "5px",
    fontSize: "0.72rem",
    fontWeight: "bold",
    padding: "5px 9px",
    whiteSpace: "nowrap",
  },
  ownedTag: {
    fontSize: "0.6rem",
    fontWeight: "800",
    color: "#10b981",
    letterSpacing: "0.5px",
  },
};
