import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getPages, createPage, deletePage, type PageResponse, type SiteResponse } from "../api/sites.api";
import { getTemplates, type TemplateResponse } from "../api/templates.api";
import { generatePage as aiGeneratePage } from "../api/ai.api";
import { apiFetch } from "../api/client";

/* ── Mini Preview Renderer ───────────────────────────────────────── */

interface MiniNode {
  id?: string;
  type?: string;
  props?: Record<string, unknown>;
  style?: Record<string, unknown>;
  children?: MiniNode[];
}

function renderMiniNode(node: MiniNode, key: number | string): React.ReactNode {
  const p = node.props || {};
  const rawStyle = node.style || {};
  // Extract overrides and clean style
  const { overrides: _, ...cleanStyle } = rawStyle as Record<string, string> & { overrides?: unknown };
  const style: React.CSSProperties = cleanStyle as React.CSSProperties;

  const children = Array.isArray(node.children) && node.children.length > 0
    ? node.children.map((c, i) => renderMiniNode(c, i))
    : null;

  switch (node.type) {
    case "Section":
    case "Container":
    case "Column":
    case "Row":
    case "Grid":
      return <div key={key} style={style}>{children}</div>;
    case "Heading": {
      const Tag = (String(p.level || "h2")) as keyof React.JSX.IntrinsicElements;
      return <Tag key={key} style={{ margin: 0, font: "inherit", fontSize: "inherit", fontWeight: "inherit", color: "inherit", ...style }}>{String(p.text || "")}</Tag>;
    }
    case "Text":
      return <p key={key} style={{ margin: 0, whiteSpace: "pre-wrap", ...style }}>{String(p.text || "")}</p>;
    case "Image":
      return <img key={key} src={String(p.src || "")} alt={String(p.alt || "")} style={{ maxWidth: "100%", display: "block", ...style }} />;
    case "Button":
      return <span key={key} style={{ display: "inline-block", ...style }}>{String(p.text || "Button")}</span>;
    case "Spacer":
      return <div key={key} style={style} />;
    case "Divider":
      return <hr key={key} style={{ border: "none", ...style }} />;
    case "Icon":
      return <span key={key} style={style}>{String(p.emoji || "")}</span>;
    case "Badge":
      return <span key={key} style={style}>{String(p.text || "")}</span>;
    case "Counter":
      return (
        <div key={key} style={style}>
          <div style={{ fontSize: "2.5em", fontWeight: 800, lineHeight: 1.1 }}>{String(p.value || "0")}</div>
          <div style={{ fontSize: "0.9em", opacity: 0.7, marginTop: "4px" }}>{String(p.label || "")}</div>
        </div>
      );
    case "Testimonial":
      return (
        <div key={key} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", ...style }}>
          {p.avatar && <img src={String(p.avatar)} alt="" style={{ width: 48, height: 48, borderRadius: "50%", objectFit: "cover" }} />}
          <p style={{ margin: 0, fontStyle: "italic", fontSize: "0.9em" }}>&ldquo;{String(p.text || "")}&rdquo;</p>
          <div style={{ fontWeight: 600, fontSize: "0.85em" }}>{String(p.name || "")}</div>
        </div>
      );
    case "PricingCard": {
      const features = String(p.features || "").split("\n").filter(Boolean);
      return (
        <div key={key} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px", ...style }}>
          <div style={{ fontSize: "1.1em", fontWeight: 700 }}>{String(p.title || "")}</div>
          <div><span style={{ fontSize: "2em", fontWeight: 800 }}>{String(p.price || "")}</span><span style={{ opacity: 0.6 }}>{String(p.period || "")}</span></div>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, width: "100%", textAlign: "left" }}>
            {features.slice(0, 4).map((f, i) => <li key={i} style={{ padding: "4px 0", fontSize: "0.85em", borderBottom: "1px solid #f0f0f0" }}>{f}</li>)}
          </ul>
          <span style={{ display: "inline-block", padding: "8px 20px", background: p.highlighted === "true" ? "#2563eb" : "#111", color: "#fff", borderRadius: "6px", fontWeight: 600, fontSize: "0.9em" }}>{String(p.ctaText || "Get Started")}</span>
        </div>
      );
    }
    case "Accordion": {
      const items = String(p.items || "").split("\n").filter(Boolean);
      return (
        <div key={key} style={style}>
          {items.slice(0, 3).map((line, i) => {
            const [title] = line.split("|");
            return <div key={i} style={{ padding: "10px 12px", borderBottom: "1px solid #e5e5e5", fontSize: "0.9em", fontWeight: 500 }}>{title}</div>;
          })}
        </div>
      );
    }
    case "Avatar":
      return <img key={key} src={String(p.src || "")} alt="" style={{ width: Number(p.size) || 60, height: Number(p.size) || 60, borderRadius: "50%", objectFit: "cover", ...style }} />;
    case "Rating": {
      const val = Number(p.value) || 0;
      const max = Number(p.max) || 5;
      return <span key={key} style={style}>{Array.from({ length: max }, (_, i) => i < val ? "\u2605" : "\u2606").join("")}</span>;
    }
    case "SocialLinks":
      return <div key={key} style={style}>{"\u{1F517} \u{1F517} \u{1F517}"}</div>;
    case "List": {
      const items = String(p.items || "").split("\n").filter(Boolean);
      return (
        <ul key={key} style={{ margin: 0, ...style }}>
          {items.slice(0, 4).map((item, i) => <li key={i}>{item}</li>)}
        </ul>
      );
    }
    case "Quote":
      return <blockquote key={key} style={{ margin: 0, ...style }}>&ldquo;{String(p.text || "")}&rdquo;</blockquote>;
    default:
      return children ? <div key={key} style={style}>{children}</div> : <div key={key} style={{ padding: "8px", background: "#f0f0f0", borderRadius: "4px", fontSize: "10px", color: "#999", ...style }}>{node.type}</div>;
  }
}

function MiniPreview({ nodes }: { nodes: unknown[] }) {
  const containerWidth = 1200;
  const displayWidth = 220;
  const scale = displayWidth / containerWidth;
  const displayHeight = 160;
  const innerHeight = displayHeight / scale;

  return (
    <div style={{
      width: displayWidth,
      height: displayHeight,
      overflow: "hidden",
      borderRadius: "6px",
      background: "#fff",
      border: "1px solid #eee",
      position: "relative",
    }}>
      <div style={{
        width: containerWidth,
        height: innerHeight,
        transform: `scale(${scale})`,
        transformOrigin: "top left",
        pointerEvents: "none",
        overflow: "hidden",
        fontSize: "16px",
        fontFamily: "system-ui, -apple-system, sans-serif",
        lineHeight: 1.5,
        color: "#1e293b",
      }}>
        {(nodes as MiniNode[]).map((node, i) => renderMiniNode(node, i))}
      </div>
    </div>
  );
}

export function SiteDetail() {
  const { siteId } = useParams<{ siteId: string }>();
  const navigate = useNavigate();
  const [site, setSite] = useState<SiteResponse | null>(null);
  const [pages, setPages] = useState<PageResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!siteId) return;
    Promise.all([
      apiFetch<SiteResponse>(`/sites/${siteId}`),
      getPages(siteId),
    ])
      .then(([s, p]) => {
        setSite(s);
        setPages(p);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [siteId]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deletePage(deleteTarget.id);
      setPages((prev) => prev.filter((p) => p._id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      console.error("Failed to delete page:", err);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <div style={styles.loading}>Loading...</div>;
  if (!site) return <div style={styles.loading}>Site not found</div>;

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.headerLeft}>
          <Link to="/" style={styles.backLink}>&larr; All Sites</Link>
          <h1 style={styles.siteName}>{site.name}</h1>
        </div>
        <div style={styles.headerRight}>
          <button
            onClick={() => setShowAddModal(true)}
            style={styles.addBtn}
          >
            + Add Page
          </button>
        </div>
      </header>
      <main style={styles.main}>
        <h2 style={styles.sectionTitle}>Pages ({pages.length})</h2>
        {pages.length === 0 ? (
          <div style={styles.empty}>
            <p style={{ color: "#888", marginBottom: "12px" }}>No pages yet.</p>
            <button onClick={() => setShowAddModal(true)} style={styles.addBtn}>
              + Add Your First Page
            </button>
          </div>
        ) : (
          <div style={styles.grid}>
            {pages.map((page) => (
              <div key={page._id} style={styles.card}>
                <Link to={`/editor/${page._id}`} style={styles.cardLink}>
                  <div style={styles.cardPreview}>
                    <span style={styles.cardIcon}>&#9998;</span>
                  </div>
                  <div style={styles.cardBody}>
                    <h3 style={styles.cardTitle}>{page.title}</h3>
                    <span style={styles.cardSlug}>/{page.slug}</span>
                    <span style={styles.cardStatus}>{page.status}</span>
                  </div>
                </Link>
                <button
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); setDeleteTarget({ id: page._id, title: page.title }); }}
                  style={styles.deletePageBtn}
                  title="Delete page"
                >
                  &#10005;
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div style={deleteStyles.overlay} onClick={() => !deleting && setDeleteTarget(null)}>
          <div style={deleteStyles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={deleteStyles.iconWrap}>
              <span style={deleteStyles.icon}>&#9888;</span>
            </div>
            <h3 style={deleteStyles.title}>Delete Page</h3>
            <p style={deleteStyles.message}>
              Are you sure you want to delete <strong>&ldquo;{deleteTarget.title}&rdquo;</strong>? This action cannot be undone.
            </p>
            <div style={deleteStyles.actions}>
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                style={deleteStyles.cancelBtn}
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleting}
                style={deleteStyles.deleteBtn}
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddModal && siteId && (
        <AddPageModal
          siteId={siteId}
          onClose={() => setShowAddModal(false)}
          onCreated={(newPage) => {
            setPages((prev) => [newPage, ...prev]);
            navigate(`/editor/${newPage._id}`);
          }}
        />
      )}
    </div>
  );
}

/* ── Add Page Modal ──────────────────────────────────────────────── */

type ModalTab = "template" | "ai";

function AddPageModal({ siteId, onClose, onCreated }: {
  siteId: string;
  onClose: () => void;
  onCreated: (page: PageResponse) => void;
}) {
  const [title, setTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [tab, setTab] = useState<ModalTab>("template");

  // Template picker state
  const [templates, setTemplates] = useState<TemplateResponse[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(true);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);

  // AI generation state
  const [aiPageType, setAiPageType] = useState("landing");
  const [aiBusinessName, setAiBusinessName] = useState("");
  const [aiGenerating, setAiGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getTemplates("page")
      .then(setTemplates)
      .catch(() => {})
      .finally(() => setLoadingTemplates(false));
  }, []);

  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "untitled";

  const handleCreate = async (schemaJson?: unknown[]) => {
    if (!title.trim()) return;
    setCreating(true);
    setError(null);
    try {
      let finalSchema = schemaJson;

      // If a template is selected and no override schema, use it
      if (!finalSchema && selectedTemplateId) {
        const tpl = templates.find((t) => t._id === selectedTemplateId);
        if (tpl) finalSchema = tpl.schemaJson;
      }

      const newPage = await createPage(siteId, {
        title: title.trim(),
        slug,
        schemaJson: finalSchema,
      });
      onCreated(newPage);
    } catch (err) {
      console.error("Failed to create page:", err);
      setError("Failed to create page. Please try again.");
      setCreating(false);
    }
  };

  const handleAiGenerate = async () => {
    if (!title.trim()) return;
    setAiGenerating(true);
    setError(null);
    try {
      const result = await aiGeneratePage(aiPageType, aiBusinessName || undefined);
      await handleCreate(result.schemaJson);
    } catch (err) {
      console.error("AI generation failed:", err);
      setError("AI generation failed. Please try again.");
      setAiGenerating(false);
    }
  };

  const isLoading = creating || aiGenerating;

  const loadingMessage = aiGenerating
    ? "AI is generating your page... This may take a moment."
    : "Creating your page...";

  return (
    <div style={modalStyles.overlay} onClick={isLoading ? undefined : onClose}>
      <div style={modalStyles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Loading overlay */}
        {isLoading && (
          <div style={modalStyles.loadingOverlay}>
            <div style={modalStyles.loadingSpinner} />
            <div style={{ fontSize: "16px", fontWeight: 600, color: "#1e293b" }}>
              {loadingMessage}
            </div>
            <div style={{ fontSize: "13px", color: "#64748b" }}>
              Please wait, don&apos;t close this window.
            </div>
          </div>
        )}

        <div style={modalStyles.header}>
          <span style={{ fontWeight: 700, fontSize: "16px" }}>Add New Page</span>
          <button onClick={onClose} disabled={isLoading} style={{ ...modalStyles.closeBtn, opacity: isLoading ? 0.3 : 1 }}>&#10005;</button>
        </div>

        <div style={modalStyles.body}>
          {/* Page title + slug */}
          <div style={modalStyles.field}>
            <label style={modalStyles.label}>Page Title *</label>
            <input
              style={modalStyles.input}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. About Us"
              autoFocus
            />
            {title.trim() && (
              <span style={modalStyles.slugPreview}>URL: /{slug}</span>
            )}
          </div>

          {/* Error message */}
          {error && (
            <div style={{
              padding: "10px 14px", background: "#fef2f2", border: "1px solid #fecaca",
              borderRadius: "8px", color: "#dc2626", fontSize: "13px", fontWeight: 500,
            }}>
              {error}
            </div>
          )}

          {/* Tabs: Template / AI */}
          <div style={modalStyles.tabBar}>
            <button
              onClick={() => setTab("template")}
              style={{
                ...modalStyles.tabBtn,
                ...(tab === "template" ? modalStyles.tabBtnActive : {}),
              }}
            >
              Choose Template
            </button>
            <button
              onClick={() => setTab("ai")}
              style={{
                ...modalStyles.tabBtn,
                ...(tab === "ai" ? modalStyles.tabBtnActive : {}),
              }}
            >
              Generate with AI
            </button>
          </div>

          {tab === "template" ? (
            <>
              {/* Template picker grid */}
              <div style={modalStyles.templateGrid}>
                {/* Blank page option */}
                <div
                  onClick={() => setSelectedTemplateId(null)}
                  style={{
                    ...modalStyles.templateCard,
                    ...(selectedTemplateId === null ? modalStyles.templateCardSelected : {}),
                  }}
                >
                  <div style={modalStyles.blankPreview}>
                    <span style={{ fontSize: "32px", color: "#ccc" }}>&#10133;</span>
                  </div>
                  <div style={modalStyles.templateName}>Blank Page</div>
                </div>

                {loadingTemplates ? (
                  <div style={{ padding: "20px", color: "#888", fontSize: "13px", gridColumn: "span 2" }}>
                    Loading templates...
                  </div>
                ) : (
                  templates.map((tpl) => (
                    <div
                      key={tpl._id}
                      onClick={() => setSelectedTemplateId(tpl._id)}
                      style={{
                        ...modalStyles.templateCard,
                        ...(selectedTemplateId === tpl._id ? modalStyles.templateCardSelected : {}),
                      }}
                    >
                      <MiniPreview nodes={tpl.schemaJson} />
                      <div style={modalStyles.templateName}>{tpl.name}</div>
                      {tpl.category && (
                        <div style={modalStyles.templateCategory}>{tpl.category}</div>
                      )}
                    </div>
                  ))
                )}
              </div>

              <button
                onClick={() => handleCreate()}
                disabled={!title.trim() || isLoading}
                style={{
                  ...modalStyles.createBtn,
                  opacity: !title.trim() || isLoading ? 0.5 : 1,
                }}
              >
                {creating ? "Creating..." : selectedTemplateId ? "Create from Template" : "Create Blank Page"}
              </button>
            </>
          ) : (
            <>
              {/* AI generation */}
              <div style={modalStyles.field}>
                <label style={modalStyles.label}>Page Type</label>
                <select
                  style={modalStyles.input}
                  value={aiPageType}
                  onChange={(e) => setAiPageType(e.target.value)}
                >
                  {AI_PAGE_TYPES.map((pt) => (
                    <option key={pt.value} value={pt.value}>{pt.label}</option>
                  ))}
                </select>
              </div>
              <div style={modalStyles.field}>
                <label style={modalStyles.label}>Business Name (optional)</label>
                <input
                  style={modalStyles.input}
                  value={aiBusinessName}
                  onChange={(e) => setAiBusinessName(e.target.value)}
                  placeholder="e.g. Acme Corp"
                />
              </div>
              <div style={{ fontSize: "11px", color: "#888", lineHeight: 1.4 }}>
                AI will generate a professional page layout with placeholder content. You can edit everything after creation.
              </div>
              <button
                onClick={handleAiGenerate}
                disabled={!title.trim() || isLoading}
                style={{
                  ...modalStyles.createBtn,
                  background: "#7c3aed",
                  opacity: !title.trim() || isLoading ? 0.5 : 1,
                }}
              >
                {aiGenerating ? "Generating..." : "Generate with AI"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const AI_PAGE_TYPES = [
  { value: "landing", label: "Landing Page" },
  { value: "about", label: "About Us" },
  { value: "services", label: "Services" },
  { value: "contact", label: "Contact" },
  { value: "pricing", label: "Pricing" },
  { value: "faq", label: "FAQ" },
  { value: "blog", label: "Blog" },
  { value: "portfolio", label: "Portfolio" },
];

/* ── Styles ──────────────────────────────────────────────────────── */

const styles: Record<string, React.CSSProperties> = {
  container: { minHeight: "100vh", background: "#f5f5f5" },
  loading: { padding: "60px", textAlign: "center", fontSize: "16px" },
  header: {
    padding: "20px 32px",
    background: "#fff",
    borderBottom: "1px solid #e5e5e5",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerLeft: { display: "flex", alignItems: "center", gap: "20px" },
  headerRight: { display: "flex", alignItems: "center", gap: "12px" },
  backLink: { fontSize: "14px", color: "#666" },
  siteName: { fontSize: "22px", fontWeight: 700 },
  addBtn: {
    padding: "8px 20px",
    background: "#2563eb",
    color: "#fff",
    borderRadius: "8px",
    fontWeight: 600,
    fontSize: "14px",
    border: "none",
    cursor: "pointer",
  },
  main: { padding: "32px" },
  sectionTitle: { fontSize: "18px", fontWeight: 600, marginBottom: "20px" },
  empty: {
    textAlign: "center",
    padding: "60px 20px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
    gap: "20px",
  },
  card: {
    position: "relative",
    background: "#fff",
    borderRadius: "12px",
    border: "1px solid #e5e5e5",
    overflow: "hidden",
    transition: "box-shadow 0.15s",
  },
  cardLink: {
    display: "block",
  },
  cardPreview: {
    height: "120px",
    background: "linear-gradient(135deg, #04578a, #11a2ff)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  cardIcon: { fontSize: "32px", color: "#fff", opacity: 0.6 },
  cardBody: { padding: "16px", display: "flex", flexDirection: "column", gap: "4px" },
  cardTitle: { fontSize: "16px", fontWeight: 600 },
  cardSlug: { fontSize: "13px", color: "#888" },
  cardStatus: {
    fontSize: "12px",
    color: "#16a34a",
    fontWeight: 600,
    textTransform: "uppercase",
    marginTop: "4px",
  },
  deletePageBtn: {
    position: "absolute",
    top: "8px",
    right: "8px",
    zIndex: 10,
    background: "rgba(220,38,38,0.85)",
    border: "none",
    borderRadius: "50%",
    width: "28px",
    height: "28px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    fontSize: "14px",
    fontWeight: 700,
    cursor: "pointer",
    transition: "background 0.15s",
  },
};

const deleteStyles: Record<string, React.CSSProperties> = {
  overlay: {
    position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
    background: "rgba(0,0,0,0.5)", display: "flex",
    alignItems: "center", justifyContent: "center", zIndex: 10001,
  },
  modal: {
    background: "#fff", borderRadius: "16px", width: "400px",
    maxWidth: "90vw", padding: "32px", textAlign: "center",
    boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
  },
  iconWrap: {
    width: "56px", height: "56px", borderRadius: "50%",
    background: "#fef2f2", display: "flex", alignItems: "center",
    justifyContent: "center", margin: "0 auto 16px",
  },
  icon: { fontSize: "28px", color: "#dc2626" },
  title: {
    margin: "0 0 8px", fontSize: "20px", fontWeight: 700, color: "#1e293b",
  },
  message: {
    margin: "0 0 24px", fontSize: "14px", color: "#64748b", lineHeight: 1.6,
  },
  actions: {
    display: "flex", gap: "12px", justifyContent: "center",
  },
  cancelBtn: {
    padding: "10px 28px", background: "#fff", color: "#374151",
    border: "1px solid #d1d5db", borderRadius: "8px", fontSize: "14px",
    fontWeight: 600, cursor: "pointer",
  },
  deleteBtn: {
    padding: "10px 28px", background: "#dc2626", color: "#fff",
    border: "none", borderRadius: "8px", fontSize: "14px",
    fontWeight: 600, cursor: "pointer",
  },
};

const modalStyles: Record<string, React.CSSProperties> = {
  overlay: {
    position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
    background: "rgba(0,0,0,0.4)", display: "flex",
    alignItems: "center", justifyContent: "center", zIndex: 10000,
  },
  modal: {
    background: "#fff", borderRadius: "12px", width: "720px",
    maxWidth: "90vw", maxHeight: "85vh", overflow: "auto",
    boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
    position: "relative",
  },
  loadingOverlay: {
    position: "absolute", inset: 0, zIndex: 10,
    background: "rgba(255,255,255,0.95)", backdropFilter: "blur(4px)",
    display: "flex", flexDirection: "column", alignItems: "center",
    justifyContent: "center", gap: "16px", borderRadius: "12px",
  },
  loadingSpinner: {
    width: "40px", height: "40px",
    border: "4px solid #e5e7eb", borderTop: "4px solid #2563eb",
    borderRadius: "50%", animation: "spin 1s linear infinite",
  },
  header: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "16px 20px", borderBottom: "1px solid #eee",
  },
  closeBtn: {
    background: "none", border: "none", fontSize: "16px",
    cursor: "pointer", color: "#888", padding: "2px 6px",
  },
  body: {
    padding: "20px", display: "flex", flexDirection: "column", gap: "14px",
  },
  field: { display: "flex", flexDirection: "column", gap: "4px" },
  label: { fontSize: "12px", color: "#555", fontWeight: 600 },
  input: {
    padding: "8px 12px", border: "1px solid #ddd", borderRadius: "6px",
    fontSize: "14px", fontFamily: "inherit", outline: "none",
    width: "100%", boxSizing: "border-box" as const,
  },
  slugPreview: {
    fontSize: "11px", color: "#888", marginTop: "2px",
  },
  tabBar: {
    display: "flex", gap: "4px", borderBottom: "1px solid #eee",
    paddingBottom: "0px",
  },
  tabBtn: {
    flex: 1, padding: "8px 12px", background: "transparent",
    border: "none", borderBottom: "2px solid transparent",
    fontSize: "13px", fontWeight: 600, color: "#888",
    cursor: "pointer",
  },
  tabBtnActive: {
    color: "#2563eb", borderBottomColor: "#2563eb",
  },
  templateGrid: {
    display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px",
    maxHeight: "420px", overflowY: "auto", padding: "2px",
  },
  templateCard: {
    display: "flex", flexDirection: "column", alignItems: "center",
    gap: "6px", padding: "8px",
    border: "2px solid #e5e5e5", borderRadius: "10px",
    cursor: "pointer", transition: "border-color 0.15s, background 0.15s, box-shadow 0.15s",
    textAlign: "center",
  },
  templateCardSelected: {
    borderColor: "#2563eb", background: "#eff6ff", boxShadow: "0 0 0 2px rgba(37,99,235,0.2)",
  },
  blankPreview: {
    width: 220, height: 160, borderRadius: "6px",
    background: "#f9fafb", border: "1px solid #eee",
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  templateName: { fontSize: "12px", fontWeight: 600, color: "#333" },
  templateCategory: { fontSize: "10px", color: "#888", textTransform: "uppercase" as const },
  createBtn: {
    padding: "10px 20px", background: "#2563eb", color: "#fff",
    border: "none", borderRadius: "8px", fontSize: "14px",
    fontWeight: 600, cursor: "pointer", width: "100%",
  },
};
