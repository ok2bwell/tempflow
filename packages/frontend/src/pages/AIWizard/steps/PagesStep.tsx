import React from "react";

const PAGE_OPTIONS = [
  { slug: "home", label: "Home", desc: "Main landing page", required: true },
  { slug: "about", label: "About", desc: "Your story and mission" },
  { slug: "services", label: "Services", desc: "What you offer" },
  { slug: "contact", label: "Contact", desc: "Get in touch" },
  { slug: "portfolio", label: "Portfolio", desc: "Showcase your work" },
  { slug: "pricing", label: "Pricing", desc: "Plans and pricing" },
  { slug: "blog", label: "Blog", desc: "Articles and updates" },
  { slug: "faq", label: "FAQ", desc: "Frequently asked questions" },
  { slug: "landing", label: "Landing Page", desc: "Focused conversion page" },
] as const;

interface Props {
  selectedPages: string[];
  onChange: (pages: string[]) => void;
}

export function PagesStep({ selectedPages, onChange }: Props) {
  function togglePage(slug: string) {
    if (slug === "home") return; // Always required
    if (selectedPages.includes(slug)) {
      onChange(selectedPages.filter((p) => p !== slug));
    } else {
      onChange([...selectedPages, slug]);
    }
  }

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Which pages do you need?</h2>
      <p style={styles.sub}>Select the pages for your website</p>

      <div style={styles.grid}>
        {PAGE_OPTIONS.map((page) => {
          const selected = selectedPages.includes(page.slug);
          return (
            <button
              key={page.slug}
              type="button"
              onClick={() => togglePage(page.slug)}
              style={{
                ...styles.card,
                ...(selected ? styles.cardActive : {}),
                ...("required" in page && page.required
                  ? { opacity: 1, cursor: "default" }
                  : {}),
              }}
            >
              <div style={styles.cardHeader}>
                <span style={styles.cardLabel}>{page.label}</span>
                <span
                  style={{
                    ...styles.check,
                    ...(selected ? styles.checkActive : {}),
                  }}
                >
                  {selected ? "\u2713" : ""}
                </span>
              </div>
              <span style={styles.cardDesc}>{page.desc}</span>
              {"required" in page && page.required && (
                <span style={styles.required}>Required</span>
              )}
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
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
    gap: "12px",
  },
  card: {
    padding: "16px",
    border: "2px solid #e5e5e5",
    borderRadius: "12px",
    background: "#fff",
    textAlign: "left",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  cardActive: { borderColor: "#2563eb", background: "#eff6ff" },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardLabel: { fontSize: "15px", fontWeight: 600 },
  cardDesc: { fontSize: "13px", color: "#666" },
  check: {
    width: "22px",
    height: "22px",
    borderRadius: "6px",
    border: "2px solid #ddd",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "13px",
    fontWeight: 700,
  },
  checkActive: {
    background: "#2563eb",
    borderColor: "#2563eb",
    color: "#fff",
  },
  required: {
    fontSize: "11px",
    color: "#2563eb",
    fontWeight: 600,
    marginTop: "4px",
  },
};
