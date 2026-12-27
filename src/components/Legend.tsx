import React, { useState } from "react";

export default function Legend() {
  const [isOpen, setIsOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : false
  );

  return (
    <div style={styles.wrapper}>
      {isOpen && (
        <div style={styles.panel}>
          <div style={styles.header}>
            <h3 style={styles.heading}>ECO-DATABASE</h3>
            <span style={styles.version}>v2.1</span>
          </div>

          <div style={styles.contentContainer}>
            <div style={styles.section}>
              <div style={styles.sectionHeader}>
                <span style={styles.sectionIcon}>🗺️</span>
                <h4 style={styles.subHeading}>TERRAIN</h4>
              </div>
              <div style={styles.terrainGrid}>
                <LegendItem color="rgb(80, 72, 92)" label="Toxic" sub="Must scrub" isBad />
                <LegendItem color="hsl(30, 40%, 35%)" label="Barren" sub="Needs water" />
                <LegendItem color="hsl(105, 58%, 42%)" label="Grass" sub="Spreads life" />
                <LegendItem color="hsl(128, 66%, 24%)" label="Forest" sub="3x bio score" />
                <LegendItem color="hsl(172, 50%, 35%)" label="Wetland" sub="Radiates mist" />
                <LegendItem color="hsl(214, 80%, 42%)" label="Water" sub="Moisture src" />
              </div>
            </div>

            <div style={styles.divider} />

            <div style={styles.section}>
              <div style={styles.sectionHeader}>
                <span style={styles.sectionIcon}>🧬</span>
                <h4 style={styles.subHeading}>FAUNA ROLES</h4>
              </div>
              <div style={styles.faunaList}>
                <LegendItem emoji="🐇" label="Rabbit" sub="Spreads grass seeds onto barren soil." />
                <LegendItem emoji="🐝" label="Bee" sub="Pollinates & accelerates forest growth." />
                <LegendItem emoji="🐺" label="Wolf" sub="Predator. Keeps rabbit herd balanced." />
              </div>
            </div>
          </div>

          <div style={styles.footer}>
            <span style={styles.tipPrefix}>TIP:</span> Water diffuses moisture outward to recover droughts.
          </div>
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          ...styles.toggleButton,
          backgroundColor: isOpen ? "rgba(17, 24, 39, 0.85)" : "#10b981",
          color: isOpen ? "#9ca3af" : "#064e3b",
          borderColor: isOpen ? "#374151" : "#059669",
        }}
      >
        {isOpen ? "MINIMIZE GUIDE" : "FIELD GUIDE 📋"}
      </button>
    </div>
  );
}

function LegendItem({
  color,
  emoji,
  label,
  sub,
  isBad,
}: {
  color?: string;
  emoji?: string;
  label: string;
  sub?: string;
  isBad?: boolean;
}) {
  return (
    <div style={styles.item}>
      <div style={styles.iconContainer}>
        {color && (
          <div
            style={{
              ...styles.swatch,
              backgroundColor: color,
              boxShadow: `0 0 6px ${color}`,
            }}
          />
        )}
        {emoji && <span style={styles.emoji}>{emoji}</span>}
      </div>
      <div style={styles.textCol}>
        <span style={{ ...styles.label, color: isBad ? "#f87171" : "#e5e7eb" }}>
          {label}
        </span>
        {sub && <span style={styles.subLabel}>{sub}</span>}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    flex: 1,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    justifyContent: "flex-start",
    gap: "8px",
    fontFamily: "'Inter', sans-serif",
  },
  toggleButton: {
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#374151",
    padding: "7px 14px",
    borderRadius: "20px",
    cursor: "pointer",
    fontSize: "0.68rem",
    fontWeight: "800",
    letterSpacing: "1px",
    backdropFilter: "blur(4px)",
    transition: "all 0.2s ease",
    boxShadow: "0 4px 8px rgba(0,0,0,0.3)",
    textTransform: "uppercase",
    flexShrink: 0,
  },
  panel: {
    width: "100%",
    flex: 1,
    minHeight: 0,
    backgroundColor: "rgba(17, 24, 39, 0.94)",
    backdropFilter: "blur(16px)",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "#374151",
    borderRadius: "10px",
    padding: "12px 13px",
    boxShadow: "0 16px 24px -5px rgba(0, 0, 0, 0.55)",
    color: "#f3f4f6",
    animation: "fade-in 0.2s ease-out",
    display: "flex",
    flexDirection: "column",
    boxSizing: "border-box",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid #374151",
    paddingBottom: "7px",
    marginBottom: "8px",
    flexShrink: 0,
  },
  heading: {
    margin: 0,
    fontSize: "0.78rem",
    color: "#60a5fa",
    letterSpacing: "1px",
    fontWeight: "800",
  },
  version: {
    fontSize: "0.58rem",
    color: "#6b7280",
    fontFamily: "'Courier New', monospace",
  },
  contentContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    overflowY: "auto",
    flex: 1,
    minHeight: 0,
    paddingRight: "2px",
  },
  section: {
    display: "flex",
    flexDirection: "column",
    gap: "5px",
  },
  sectionHeader: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
  },
  sectionIcon: {
    fontSize: "0.75rem",
  },
  subHeading: {
    margin: 0,
    fontSize: "0.6rem",
    color: "#9ca3af",
    textTransform: "uppercase",
    letterSpacing: "0.6px",
    fontWeight: "700",
  },
  terrainGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "5px",
  },
  faunaList: {
    display: "flex",
    flexDirection: "column",
    gap: "5px",
  },
  item: {
    display: "flex",
    alignItems: "flex-start",
    gap: "7px",
    backgroundColor: "rgba(0,0,0,0.22)",
    padding: "5px 6px",
    borderRadius: "6px",
  },
  iconContainer: {
    marginTop: "2px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "14px",
    flexShrink: 0,
  },
  swatch: {
    width: "11px",
    height: "11px",
    borderRadius: "2px",
    border: "1px solid rgba(255,255,255,0.2)",
  },
  emoji: {
    fontSize: "0.85rem",
    lineHeight: "1",
  },
  textCol: {
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
  },
  label: {
    fontSize: "0.71rem",
    fontWeight: "600",
    lineHeight: "1.15",
  },
  subLabel: {
    fontSize: "0.6rem",
    color: "#9ca3af",
    lineHeight: "1.2",
  },
  divider: {
    height: "1px",
    backgroundColor: "#374151",
    margin: "2px 0",
  },
  footer: {
    marginTop: "8px",
    paddingTop: "8px",
    borderTop: "1px dashed #374151",
    fontSize: "0.62rem",
    color: "#9ca3af",
    lineHeight: "1.35",
    flexShrink: 0,
  },
  tipPrefix: {
    color: "#10b981",
    fontWeight: "bold",
    marginRight: "4px",
  },
};
