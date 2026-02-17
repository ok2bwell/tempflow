import React from "react";

const SECTION_OPTIONS = [
  { key: "hero", label: "Hero Banner", defaultOn: true },
  { key: "features", label: "Features / Services", defaultOn: true },
  { key: "cta", label: "Call to Action", defaultOn: true },
  { key: "testimonials", label: "Testimonials" },
  { key: "pricing", label: "Pricing Table" },
  { key: "faq", label: "FAQ" },
  { key: "team", label: "Team Members" },
  { key: "gallery", label: "Image Gallery" },
] as const;

interface Props {
  sections: Record<string, boolean>;
  onChange: (sections: Record<string, boolean>) => void;
}

export function SectionsStep({ sections, onChange }: Props) {
  function toggle(key: string) {
    onChange({ ...sections, [key]: !sections[key] });
  }

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>What sections should your pages include?</h2>
      <p style={styles.sub}>
        These apply primarily to your home page. Other pages get appropriate
        sections automatically.
      </p>

      <div style={styles.grid}>
        {SECTION_OPTIONS.map((opt) => {
          const enabled = sections[opt.key] ?? false;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => toggle(opt.key)}
              style={{
                ...styles.item,
                ...(enabled ? styles.itemActive : {}),
              }}
            >
              <span
                style={{
                  ...styles.toggle,
                  ...(enabled ? styles.toggleActive : {}),
                }}
              >
                {enabled ? "\u2713" : ""}
              </span>
              <span style={styles.itemLabel}>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { display: "flex", flexDirection: "column", gap: "8px" },
  heading: { fontSize: "22px", fontWeight: 600 },
  sub: { fontSize: "14px", color: "#666", marginBottom: "12px" },
  grid: { display: "flex", flexDirection: "column", gap: "8px" },
  item: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "14px 16px",
    border: "2px solid #e5e5e5",
    borderRadius: "10px",
    background: "#fff",
    cursor: "pointer",
    textAlign: "left",
  },
  itemActive: { borderColor: "#2563eb", background: "#eff6ff" },
  toggle: {
    width: "24px",
    height: "24px",
    borderRadius: "6px",
    border: "2px solid #ddd",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "14px",
    fontWeight: 700,
    flexShrink: 0,
  },
  toggleActive: {
    background: "#2563eb",
    borderColor: "#2563eb",
    color: "#fff",
  },
  itemLabel: { fontSize: "15px", fontWeight: 500 },
};
