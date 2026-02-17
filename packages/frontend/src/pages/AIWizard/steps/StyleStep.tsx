import React from "react";

const STYLE_OPTIONS = [
  {
    value: "modern",
    label: "Modern",
    desc: "Clean lines, generous whitespace, contemporary feel",
  },
  {
    value: "classic",
    label: "Classic",
    desc: "Timeless elegance, serif fonts, traditional layout",
  },
  {
    value: "bold",
    label: "Bold",
    desc: "Strong colors, large type, high-contrast",
  },
  {
    value: "minimal",
    label: "Minimal",
    desc: "Less is more, subtle colors, focused content",
  },
  {
    value: "playful",
    label: "Playful",
    desc: "Vibrant colors, rounded shapes, casual tone",
  },
] as const;

const MOOD_OPTIONS = ["warm", "cool", "neutral", "vibrant", "muted"] as const;

interface Props {
  stylePreference: string;
  colorMood: string;
  primaryColor: string;
  onChange: (field: string, value: string) => void;
}

export function StyleStep({
  stylePreference,
  colorMood,
  primaryColor,
  onChange,
}: Props) {
  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Choose your style</h2>

      <div style={styles.styleGrid}>
        {STYLE_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange("stylePreference", opt.value)}
            style={{
              ...styles.styleCard,
              ...(stylePreference === opt.value ? styles.styleCardActive : {}),
            }}
          >
            <span style={styles.styleLabel}>{opt.label}</span>
            <span style={styles.styleDesc}>{opt.desc}</span>
          </button>
        ))}
      </div>

      <label style={styles.label}>Color mood</label>
      <div style={styles.chipRow}>
        {MOOD_OPTIONS.map((mood) => (
          <button
            key={mood}
            type="button"
            onClick={() => onChange("colorMood", mood)}
            style={{
              ...styles.chip,
              ...(colorMood === mood ? styles.chipActive : {}),
            }}
          >
            {mood.charAt(0).toUpperCase() + mood.slice(1)}
          </button>
        ))}
      </div>

      <label style={styles.label}>Primary color (optional)</label>
      <div style={styles.colorRow}>
        <input
          type="color"
          value={primaryColor || "#2563eb"}
          onChange={(e) => onChange("primaryColor", e.target.value)}
          style={styles.colorPicker}
        />
        <input
          type="text"
          value={primaryColor}
          onChange={(e) => onChange("primaryColor", e.target.value)}
          placeholder="#2563eb"
          style={styles.colorInput}
        />
        {primaryColor && (
          <button
            type="button"
            onClick={() => onChange("primaryColor", "")}
            style={styles.clearBtn}
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { display: "flex", flexDirection: "column", gap: "8px" },
  heading: { fontSize: "22px", fontWeight: 600, marginBottom: "12px" },
  label: {
    fontSize: "14px",
    fontWeight: 600,
    color: "#444",
    marginTop: "16px",
  },
  styleGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
    gap: "12px",
  },
  styleCard: {
    padding: "20px 16px",
    border: "2px solid #e5e5e5",
    borderRadius: "12px",
    background: "#fff",
    textAlign: "left",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  styleCardActive: {
    borderColor: "#2563eb",
    background: "#eff6ff",
  },
  styleLabel: { fontSize: "16px", fontWeight: 600 },
  styleDesc: { fontSize: "13px", color: "#666" },
  chipRow: { display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "4px" },
  chip: {
    padding: "8px 16px",
    border: "1px solid #ddd",
    borderRadius: "20px",
    background: "#fff",
    fontSize: "13px",
    cursor: "pointer",
  },
  chipActive: {
    background: "#2563eb",
    color: "#fff",
    borderColor: "#2563eb",
  },
  colorRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginTop: "4px",
  },
  colorPicker: {
    width: "40px",
    height: "40px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    padding: 0,
  },
  colorInput: {
    padding: "8px 12px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "14px",
    width: "120px",
  },
  clearBtn: {
    padding: "6px 12px",
    background: "transparent",
    border: "1px solid #ddd",
    borderRadius: "6px",
    fontSize: "13px",
    cursor: "pointer",
  },
};
