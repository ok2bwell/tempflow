import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  getTemplates,
  type TemplateResponse,
} from "../api/templates.api";
import { createSite, createPage } from "../api/sites.api";
import { MiniPreview } from "./MiniPreview";

const PREVIEW_RENDER_WIDTH = 1200;
const PREVIEW_VISIBLE_HEIGHT = 320;

const INDUSTRIES = [
  "All",
  "Restaurant & Food",
  "Legal & Law",
  "Healthcare",
  "Technology",
  "Real Estate",
  "Fitness & Wellness",
  "Photography",
  "Agency & Consulting",
  "E-commerce",
  "Non-profit",
  "Construction",
  "Finance",
  "Beauty & Salon",
  "Education",
  "Religious",
  "Government",
  "Events",
  "Travel & Tourism",
  "Automotive",
  "Dental",
  "Architecture",
  "Entertainment",
  "Portfolio",
  "Media",
  "Landing Page",
];

export function TemplateGallery() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<TemplateResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [industry, setIndustry] = useState("All");
  const [applying, setApplying] = useState<string | null>(null);

  useEffect(() => {
    getTemplates("kit")
      .then(setTemplates)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let list = templates;
    if (industry !== "All") {
      list = list.filter((t) =>
        t.industry?.toLowerCase().includes(industry.toLowerCase()),
      );
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.description?.toLowerCase().includes(q) ||
          t.industry?.toLowerCase().includes(q) ||
          t.tags?.some((tag) => tag.toLowerCase().includes(q)),
      );
    }
    return list;
  }, [templates, industry, search]);

  async function handleUseTemplate(tmpl: TemplateResponse) {
    setApplying(tmpl._id);
    try {
      const site = await createSite({
        name: tmpl.name,
        globalStyles: (tmpl.globalStyles ?? {}) as Record<string, unknown>,
      });
      if (tmpl.schemaJson && tmpl.schemaJson.length > 0) {
        await createPage(site._id, {
          title: "Home",
          slug: "home",
          schemaJson: tmpl.schemaJson,
        });
      }
      navigate(`/sites/${site._id}`);
    } catch {
      setApplying(null);
    }
  }

  return (
    <div style={s.container}>
      <header style={s.header}>
        <button onClick={() => navigate("/")} style={s.backBtn}>
          &#8592; Back
        </button>
        <span style={s.headerTitle}>Tempflow Templates</span>
        <div style={{ width: 80 }} />
      </header>

      <div style={s.hero}>
        <h1 style={s.heroTitle}>Pick the Website Template You Love</h1>
        <p style={s.heroSub}>
          Start with a designer-made template. Customize anything to match your brand.
        </p>
        <div style={s.searchWrap}>
          <span style={s.searchIcon}>&#x1F50D;</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search all templates..."
            style={s.searchInput}
          />
        </div>
      </div>

      <div style={s.filterBar}>
        <div style={s.filterScroll}>
          {INDUSTRIES.map((ind) => (
            <button
              key={ind}
              onClick={() => setIndustry(ind)}
              style={{
                ...s.filterChip,
                ...(industry === ind ? s.filterChipActive : {}),
              }}
            >
              {ind}
            </button>
          ))}
        </div>
      </div>

      <main style={s.main}>
        <div style={s.resultsHeader}>
          <h2 style={s.resultsTitle}>
            {industry === "All" ? "All Website Templates" : industry}
          </h2>
          <span style={s.resultsCount}>
            {filtered.length} template{filtered.length !== 1 ? "s" : ""}
          </span>
        </div>

        {loading ? (
          <div style={s.loadingWrap}>
            <div style={s.spinner} />
            <p>Loading templates...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div style={s.emptyWrap}>
            <p style={s.emptyText}>
              No templates found{search ? ` for "${search}"` : ""}.
            </p>
          </div>
        ) : (
          <div style={s.grid}>
            {filtered.map((tmpl) => (
              <TemplateCard
                key={tmpl._id}
                template={tmpl}
                applying={applying === tmpl._id}
                onUse={() => handleUseTemplate(tmpl)}
              />
            ))}
          </div>
        )}
      </main>

      {applying && (
        <div style={s.overlay}>
          <div style={s.overlayCard}>
            <div style={s.spinner} />
            <p style={{ fontWeight: 600, fontSize: 18 }}>
              Creating your site...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Template Card ──────────────────────────────────────────────

function TemplateCard({
  template,
  applying,
  onUse,
}: {
  template: TemplateResponse;
  applying: boolean;
  onUse: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  // Calculate scale to fit 1200px into the card width (~400px)
  const scale = 0.34;

  return (
    <div
      style={{
        ...s.card,
        ...(hovered ? s.cardHover : {}),
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Live preview */}
      <div style={s.cardPreview}>
        {/* Browser chrome */}
        <div style={s.browserBar}>
          <span style={{ ...s.dot, background: "#f87171" }} />
          <span style={{ ...s.dot, background: "#fbbf24" }} />
          <span style={{ ...s.dot, background: "#4ade80" }} />
          <div style={s.browserUrlBar}>
            <span style={s.browserUrl}>{template.name.toLowerCase().replace(/\s+/g, "")}.com</span>
          </div>
        </div>

        {/* Scaled website render */}
        <div style={s.previewViewport}>
          <div
            style={{
              width: PREVIEW_RENDER_WIDTH,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
              pointerEvents: "none",
              fontFamily: "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif",
              lineHeight: 1.5,
              color: "#1e293b",
            }}
          >
            <MiniPreview nodes={template.schemaJson} />
          </div>
        </div>

        {/* Hover overlay */}
        {hovered && (
          <div style={s.cardOverlay}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onUse();
              }}
              disabled={applying}
              style={s.useBtn}
            >
              {applying ? "Creating..." : "Use Template"}
            </button>
          </div>
        )}
      </div>

      {/* Card info */}
      <div style={s.cardInfo}>
        <h3 style={s.cardName}>{template.name}</h3>
        <div style={s.cardMeta}>
          {template.industry && (
            <span style={s.cardIndustry}>{template.industry}</span>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Styles ─────────────────────────────────────────────────────

const s: Record<string, React.CSSProperties> = {
  container: {
    minHeight: "100vh",
    background: "#f8f9fa",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 32px",
    background: "#fff",
    borderBottom: "1px solid #e5e5e5",
    position: "sticky",
    top: 0,
    zIndex: 50,
  },
  backBtn: {
    padding: "6px 16px",
    background: "transparent",
    border: "1px solid #ddd",
    borderRadius: "6px",
    fontSize: "14px",
    cursor: "pointer",
    fontFamily: "inherit",
  },
  headerTitle: { fontWeight: 600, fontSize: "16px" },

  hero: {
    textAlign: "center",
    padding: "56px 24px 36px",
    background: "#fff",
    borderBottom: "1px solid #e5e5e5",
  },
  heroTitle: {
    fontSize: "40px",
    fontWeight: 800,
    color: "#0f172a",
    marginBottom: "12px",
    letterSpacing: "-0.03em",
    lineHeight: 1.15,
  },
  heroSub: {
    fontSize: "17px",
    color: "#64748b",
    marginBottom: "28px",
    maxWidth: "520px",
    marginLeft: "auto",
    marginRight: "auto",
  },
  searchWrap: {
    display: "flex",
    alignItems: "center",
    maxWidth: "480px",
    margin: "0 auto",
    background: "#f1f5f9",
    borderRadius: "12px",
    padding: "12px 16px",
  },
  searchIcon: { fontSize: "16px", marginRight: "10px", color: "#94a3b8" },
  searchInput: {
    flex: 1,
    border: "none",
    outline: "none",
    fontSize: "15px",
    background: "transparent",
    fontFamily: "inherit",
    color: "#0f172a",
  },

  filterBar: {
    background: "#fff",
    borderBottom: "1px solid #e5e5e5",
    padding: "12px 32px",
    position: "sticky",
    top: 49,
    zIndex: 49,
  },
  filterScroll: {
    display: "flex",
    gap: "8px",
    overflowX: "auto",
    paddingBottom: "4px",
  },
  filterChip: {
    padding: "6px 16px",
    border: "1px solid #e5e5e5",
    borderRadius: "20px",
    background: "#fff",
    fontSize: "13px",
    cursor: "pointer",
    whiteSpace: "nowrap",
    fontFamily: "inherit",
    color: "#475569",
    transition: "all 0.15s",
  },
  filterChipActive: {
    background: "#0f172a",
    color: "#fff",
    borderColor: "#0f172a",
  },

  main: { padding: "32px", maxWidth: "1440px", margin: "0 auto" },
  resultsHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
  },
  resultsTitle: { fontSize: "20px", fontWeight: 700, color: "#0f172a" },
  resultsCount: { fontSize: "14px", color: "#94a3b8" },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))",
    gap: "28px",
  },
  loadingWrap: {
    textAlign: "center",
    padding: "80px 20px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
  },
  spinner: {
    width: "40px",
    height: "40px",
    border: "4px solid #e5e5e5",
    borderTop: "4px solid #2563eb",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  emptyWrap: { textAlign: "center", padding: "80px 20px" },
  emptyText: { fontSize: "16px", color: "#94a3b8" },

  // Card
  card: {
    background: "#fff",
    borderRadius: "12px",
    overflow: "hidden",
    border: "1px solid #e2e8f0",
    transition: "box-shadow 0.25s, transform 0.25s",
    cursor: "pointer",
  },
  cardHover: {
    boxShadow: "0 12px 40px rgba(0,0,0,0.12)",
    transform: "translateY(-4px)",
  },
  cardPreview: {
    position: "relative",
    height: `${PREVIEW_VISIBLE_HEIGHT}px`,
    overflow: "hidden",
    background: "#f8fafc",
    borderBottom: "1px solid #e2e8f0",
  },
  browserBar: {
    display: "flex",
    gap: "6px",
    padding: "8px 12px",
    background: "#f1f5f9",
    alignItems: "center",
    borderBottom: "1px solid #e2e8f0",
    position: "relative",
    zIndex: 1,
  },
  dot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    display: "inline-block",
    flexShrink: 0,
  },
  browserUrlBar: {
    flex: 1,
    background: "#fff",
    borderRadius: "4px",
    padding: "3px 10px",
    marginLeft: "8px",
    border: "1px solid #e2e8f0",
  },
  browserUrl: {
    fontSize: "11px",
    color: "#94a3b8",
    fontFamily: "monospace",
  },
  previewViewport: {
    overflow: "hidden",
    height: `${PREVIEW_VISIBLE_HEIGHT - 34}px`, // minus browser bar
  },
  cardOverlay: {
    position: "absolute",
    inset: 0,
    background: "rgba(15,23,42,0.55)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
    backdropFilter: "blur(2px)",
  },
  useBtn: {
    padding: "14px 36px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    fontSize: "15px",
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "inherit",
    boxShadow: "0 4px 14px rgba(37,99,235,0.4)",
    transition: "transform 0.15s",
  },
  cardInfo: { padding: "16px 18px" },
  cardName: {
    fontSize: "15px",
    fontWeight: 600,
    marginBottom: "6px",
    color: "#0f172a",
  },
  cardMeta: { display: "flex", gap: "8px", alignItems: "center" },
  cardIndustry: {
    fontSize: "11px",
    color: "#2563eb",
    background: "#eff6ff",
    padding: "3px 10px",
    borderRadius: "6px",
    fontWeight: 500,
  },

  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(15,23,42,0.6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
    backdropFilter: "blur(4px)",
  },
  overlayCard: {
    background: "#fff",
    borderRadius: "16px",
    padding: "48px",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
  },
};
