import React, { useEffect, useState, Component, type ErrorInfo, type ReactNode } from "react";
import { useParams, Link } from "react-router-dom";
import { findNode } from "@tempflow/shared";
import { useEditorState } from "./state/editor-state";
import { Canvas } from "./components/Canvas";
import { LayerPanel } from "./components/LayerPanel";
import { InspectorPanel } from "./components/InspectorPanel";
import { getPages, type PageResponse } from "../../api/sites.api";
import { getTemplates, type TemplateResponse } from "../../api/templates.api";

type Breakpoint = "desktop" | "tablet" | "mobile";

class EditorErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Editor render error:", error, info);
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 40, color: "#c00" }}>
          <h2>Editor Error</h2>
          <pre style={{ whiteSpace: "pre-wrap" }}>{this.state.error.message}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

export function EditorShell() {
  return (
    <EditorErrorBoundary>
      <EditorInner />
    </EditorErrorBoundary>
  );
}

/* ── Lightweight mini node renderer for template previews ── */

interface MiniNode {
  type?: string;
  props?: Record<string, unknown>;
  style?: Record<string, unknown>;
  children?: MiniNode[];
}

function renderMini(node: MiniNode, key: number | string): React.ReactNode {
  const p = node.props || {};
  const { overrides: _, ...cleanStyle } = (node.style || {}) as Record<string, string> & { overrides?: unknown };
  const style: React.CSSProperties = cleanStyle as React.CSSProperties;
  const kids = Array.isArray(node.children) && node.children.length > 0
    ? node.children.map((c, i) => renderMini(c, i)) : null;

  switch (node.type) {
    case "Section": case "Container": case "Column": case "Row": case "Grid":
      return <div key={key} style={style}>{kids}</div>;
    case "Heading": {
      const Tag = String(p.level || "h2") as keyof React.JSX.IntrinsicElements;
      return <Tag key={key} style={{ margin: 0, font: "inherit", fontSize: "inherit", fontWeight: "inherit", color: "inherit", ...style }}>{String(p.text || "")}</Tag>;
    }
    case "Text": return <p key={key} style={{ margin: 0, whiteSpace: "pre-wrap", ...style }}>{String(p.text || "")}</p>;
    case "Image": return <img key={key} src={String(p.src || "")} alt="" style={{ maxWidth: "100%", display: "block", ...style }} />;
    case "Button": return <span key={key} style={{ display: "inline-block", ...style }}>{String(p.text || "Button")}</span>;
    case "Spacer": return <div key={key} style={style} />;
    case "Divider": return <hr key={key} style={{ border: "none", ...style }} />;
    case "Counter": return <div key={key} style={style}><div style={{ fontSize: "2.5em", fontWeight: 800, lineHeight: 1.1 }}>{String(p.value || "")}</div><div style={{ fontSize: "0.9em", opacity: 0.7 }}>{String(p.label || "")}</div></div>;
    case "Testimonial": return <div key={key} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", ...style }}>{p.avatar && <img src={String(p.avatar)} alt="" style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover" }} />}<p style={{ margin: 0, fontStyle: "italic", fontSize: "0.85em" }}>&ldquo;{String(p.text || "")}&rdquo;</p><div style={{ fontWeight: 600, fontSize: "0.8em" }}>{String(p.name || "")}</div></div>;
    case "PricingCard": return <div key={key} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", ...style }}><div style={{ fontWeight: 700 }}>{String(p.title || "")}</div><div><span style={{ fontSize: "2em", fontWeight: 800 }}>{String(p.price || "")}</span><span style={{ opacity: 0.6 }}>{String(p.period || "")}</span></div><span style={{ padding: "6px 16px", background: p.highlighted === "true" ? "#2563eb" : "#111", color: "#fff", borderRadius: "6px", fontWeight: 600, fontSize: "0.85em" }}>{String(p.ctaText || "Get Started")}</span></div>;
    case "Accordion": { const items = String(p.items || "").split("\n").filter(Boolean); return <div key={key} style={style}>{items.slice(0, 3).map((l, i) => <div key={i} style={{ padding: "8px 12px", borderBottom: "1px solid #e5e5e5", fontSize: "0.9em" }}>{l.split("|")[0]}</div>)}</div>; }
    case "Icon": return <span key={key} style={style}>{String(p.emoji || "")}</span>;
    case "Badge": return <span key={key} style={style}>{String(p.text || "")}</span>;
    case "Avatar": return <img key={key} src={String(p.src || "")} alt="" style={{ width: Number(p.size) || 60, height: Number(p.size) || 60, borderRadius: "50%", objectFit: "cover", ...style }} />;
    default: return kids ? <div key={key} style={style}>{kids}</div> : <div key={key} style={{ padding: "4px", background: "#f0f0f0", borderRadius: "4px", fontSize: "10px", color: "#999" }}>{node.type}</div>;
  }
}

function EditorMiniPreview({ nodes }: { nodes: unknown[] }) {
  const containerWidth = 1200;
  const displayWidth = 200;
  const scale = displayWidth / containerWidth;
  const displayHeight = 140;
  const innerHeight = displayHeight / scale;
  return (
    <div style={{ width: displayWidth, height: displayHeight, overflow: "hidden", borderRadius: "6px", background: "#fff", border: "1px solid #eee" }}>
      <div style={{ width: containerWidth, height: innerHeight, transform: `scale(${scale})`, transformOrigin: "top left", pointerEvents: "none", overflow: "hidden", fontSize: "16px", fontFamily: "system-ui, sans-serif", lineHeight: 1.5, color: "#1e293b" }}>
        {(nodes as MiniNode[]).map((n, i) => renderMini(n, i))}
      </div>
    </div>
  );
}

function EmptyPageOverlay({
  onDismiss,
  onApplyTemplate,
}: {
  onDismiss: () => void;
  onApplyTemplate: (nodes: unknown[]) => void;
}) {
  const [showPicker, setShowPicker] = useState(false);
  const [templates, setTemplates] = useState<TemplateResponse[]>([]);
  const [loading, setLoading] = useState(false);

  const openPicker = () => {
    setShowPicker(true);
    setLoading(true);
    getTemplates("page")
      .then(setTemplates)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  if (showPicker) {
    return (
      <div style={overlayStyles.backdrop}>
        <div style={overlayStyles.modal}>
          <div style={overlayStyles.header}>
            <h3 style={{ margin: 0, fontSize: "18px" }}>Choose a Template</h3>
            <button onClick={() => setShowPicker(false)} style={overlayStyles.closeBtn}>X</button>
          </div>
          {loading ? (
            <div style={{ padding: "40px", textAlign: "center", color: "#666" }}>Loading templates...</div>
          ) : templates.length === 0 ? (
            <div style={{ padding: "40px", textAlign: "center", color: "#666" }}>
              No page templates available yet. Start building manually!
            </div>
          ) : (
            <div style={overlayStyles.grid}>
              {templates.map((t) => (
                <button
                  key={t._id}
                  onClick={() => onApplyTemplate(t.schemaJson)}
                  style={overlayStyles.templateCard}
                >
                  <EditorMiniPreview nodes={t.schemaJson} />
                  <span style={overlayStyles.templateName}>{t.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={overlayStyles.backdrop}>
      <div style={overlayStyles.emptyState}>
        <div style={{ fontSize: "48px", marginBottom: "16px" }}>{"\u{1F4C4}"}</div>
        <h2 style={{ margin: "0 0 8px", fontSize: "22px", color: "#1e293b" }}>This page is empty</h2>
        <p style={{ margin: "0 0 24px", color: "#64748b", fontSize: "14px" }}>
          Start building from scratch or choose a pre-built template.
        </p>
        <div style={{ display: "flex", gap: "12px" }}>
          <button onClick={onDismiss} style={overlayStyles.secondaryBtn}>
            Start Building
          </button>
          <button onClick={openPicker} style={overlayStyles.primaryBtn}>
            Choose a Template
          </button>
        </div>
      </div>
    </div>
  );
}

const overlayStyles: Record<string, React.CSSProperties> = {
  backdrop: {
    position: "absolute", inset: 0, zIndex: 100,
    display: "flex", alignItems: "center", justifyContent: "center",
    background: "rgba(255,255,255,0.92)", backdropFilter: "blur(4px)",
  },
  emptyState: {
    textAlign: "center", padding: "40px",
  },
  primaryBtn: {
    padding: "10px 24px", background: "#2563eb", color: "#fff",
    border: "none", borderRadius: "8px", fontSize: "14px",
    fontWeight: 600, cursor: "pointer",
  },
  secondaryBtn: {
    padding: "10px 24px", background: "#fff", color: "#1e293b",
    border: "1px solid #d1d5db", borderRadius: "8px", fontSize: "14px",
    fontWeight: 600, cursor: "pointer",
  },
  modal: {
    background: "#fff", borderRadius: "12px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
    width: "760px", maxWidth: "90vw", maxHeight: "80vh", overflow: "auto",
  },
  header: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "16px 20px", borderBottom: "1px solid #e5e7eb",
  },
  closeBtn: {
    background: "none", border: "none", fontSize: "16px",
    cursor: "pointer", color: "#666", padding: "4px 8px",
  },
  grid: {
    display: "grid", gridTemplateColumns: "repeat(3, 1fr)",
    gap: "12px", padding: "20px",
  },
  templateCard: {
    display: "flex", flexDirection: "column" as const, alignItems: "center",
    gap: "8px", padding: "10px", border: "2px solid #e5e7eb",
    borderRadius: "10px", cursor: "pointer", background: "#fff",
    transition: "border-color 0.15s, box-shadow 0.15s",
  },
  templateName: {
    fontSize: "13px", fontWeight: 600, color: "#1e293b",
  },
};

function EditorInner() {
  const { pageId } = useParams<{ pageId: string }>();
  const state = useEditorState(pageId);
  const [sitePages, setSitePages] = useState<PageResponse[]>([]);
  const [dismissedEmpty, setDismissedEmpty] = useState(false);

  // Fetch all pages for this site (for navbar page linking)
  useEffect(() => {
    const siteId = state.page?.siteId;
    if (!siteId) return;
    getPages(siteId).then(setSitePages).catch(() => {});
  }, [state.page?.siteId]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Don't intercept when editing in inputs
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if ((e.target as HTMLElement).contentEditable === "true") return;

      if (e.key === "Delete" || e.key === "Backspace") {
        if (state.selectedNodeId && !state.editingNodeId) {
          e.preventDefault();
          state.deleteNode(state.selectedNodeId);
        }
      }
      if (e.key === "Enter" && !e.shiftKey) {
        if (state.selectedNodeId && !state.editingNodeId) {
          const node = findNode(state.nodes, state.selectedNodeId);
          if (node && (node.type === "Heading" || node.type === "Text")) {
            e.preventDefault();
            state.startInlineEdit(state.selectedNodeId);
          }
        }
      }
      if (e.key === "Escape") {
        if (state.editingNodeId) {
          state.finishInlineEdit();
        } else if (state.selectedNodeId) {
          state.selectNode(null);
        }
      }
      // Ctrl+Z for undo
      if ((e.ctrlKey || e.metaKey) && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        state.handleUndo();
      }
      // Ctrl+Shift+Z or Ctrl+Y for redo
      if ((e.ctrlKey || e.metaKey) && ((e.key === "z" && e.shiftKey) || e.key === "y")) {
        e.preventDefault();
        state.handleRedo();
      }
      // Ctrl+S to save
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        state.handleSave();
      }
      // Ctrl+D to duplicate
      if ((e.ctrlKey || e.metaKey) && e.key === "d") {
        if (state.selectedNodeId && !state.editingNodeId) {
          e.preventDefault();
          state.duplicateNode(state.selectedNodeId);
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [state]);

  if (state.error) {
    return (
      <div style={styles.loadingWrap}>
        <span style={{ color: "#c00" }}>Error: {state.error}</span>
        <Link to="/" style={{ color: "#2563eb", marginTop: 8 }}>Back to dashboard</Link>
      </div>
    );
  }

  if (state.loading || !state.page) {
    return (
      <div style={styles.loadingWrap}>
        <div style={styles.spinner} />
        <span>Loading editor...</span>
      </div>
    );
  }

  const handleInlineFinish = (nodeId: string, newText: string) => {
    state.updateProps(nodeId, { text: newText });
    state.finishInlineEdit();
  };

  return (
    <div style={styles.container}>
      {/* Top Bar */}
      <header style={styles.topBar}>
        <div style={styles.topLeft}>
          <Link to="/" style={styles.logoLink}>Tempflow</Link>
          <span style={styles.divider}>|</span>
          <span style={styles.pageName}>{state.page.title}</span>
          {state.dirty && <span style={styles.dirtyBadge}>Unsaved</span>}
          <button
            onClick={state.handleUndo}
            disabled={!state.canUndo}
            style={{ ...styles.undoBtn, opacity: state.canUndo ? 1 : 0.3 }}
            title="Undo (Ctrl+Z)"
          >
            &#x21A9;
          </button>
          <button
            onClick={state.handleRedo}
            disabled={!state.canRedo}
            style={{ ...styles.undoBtn, opacity: state.canRedo ? 1 : 0.3 }}
            title="Redo (Ctrl+Shift+Z)"
          >
            &#x21AA;
          </button>
          {state.selectedNodeZone && state.selectedNodeZone !== "page" && (
            <span style={{
              ...styles.dirtyBadge,
              background: state.selectedNodeZone === "header" ? "#2563eb" : "#7c3aed",
              color: "#fff",
            }}>
              Editing Site {state.selectedNodeZone === "header" ? "Header" : "Footer"}
            </span>
          )}
        </div>
        <div style={styles.topCenter}>
          {(["desktop", "tablet", "mobile"] as Breakpoint[]).map((bp) => (
            <button
              key={bp}
              onClick={() => state.setBreakpoint(bp)}
              style={{
                ...styles.bpBtn,
                ...(state.breakpoint === bp ? styles.bpBtnActive : {}),
              }}
            >
              {bp === "desktop" ? "\u{1F5A5}" : bp === "tablet" ? "\u{1F4F1}" : "\u{1F4F2}"}
              <span style={styles.bpLabel}>{bp}</span>
            </button>
          ))}
        </div>
        <div style={styles.topRight}>
          <button
            onClick={state.handleSave}
            style={{
              ...styles.saveBtn,
              ...(state.dirty ? {} : { opacity: 0.6 }),
            }}
            disabled={state.saving || !state.dirty}
          >
            {state.saving ? "Saving..." : state.saved ? "Saved!" : "Save"}
          </button>
        </div>
      </header>

      <div style={styles.editorBody}>
        {/* Empty page overlay */}
        {state.nodes.length === 0 && !dismissedEmpty && (
          <EmptyPageOverlay
            onDismiss={() => setDismissedEmpty(true)}
            onApplyTemplate={(nodes) => {
              state.replaceAllNodes(nodes as import("@tempflow/shared").SchemaNode[]);
              setDismissedEmpty(true);
            }}
          />
        )}

        {/* Left Panel */}
        <LayerPanel
          nodes={state.nodes}
          selectedNodeId={state.selectedNodeId}
          onSelect={state.selectNode}
          onDelete={state.deleteNode}
          onDuplicate={state.duplicateNode}
          onReorder={state.reorderNode}
          onInsertChild={state.insertChild}
          onDragStart={(type) => state.setDraggedWidgetType(type)}
          onDragEnd={() => state.setDraggedWidgetType(null)}
        />

        {/* Canvas */}
        <Canvas
          nodes={state.nodes}
          headerNodes={state.headerNodes}
          footerNodes={state.footerNodes}
          breakpoint={state.breakpoint}
          selectedNodeId={state.selectedNodeId}
          editingNodeId={state.editingNodeId}
          onSelect={state.selectNode}
          onStartInlineEdit={state.startInlineEdit}
          onFinishInlineEdit={handleInlineFinish}
          onCancelInlineEdit={state.finishInlineEdit}
          onInsertChild={state.insertChild}
          onInsertBeside={state.insertBeside}
          onWrapInRow={state.wrapInRow}
          onAddRootNode={state.addRootNode}
          onAddHeaderNode={state.addHeaderNode}
          onAddFooterNode={state.addFooterNode}
          onUpdateStyle={state.updateStyle}
          draggedWidgetType={state.draggedWidgetType}
        />

        {/* Right Panel */}
        <InspectorPanel
          nodes={state.nodes}
          headerNodes={state.headerNodes}
          footerNodes={state.footerNodes}
          selectedNodeId={state.selectedNodeId}
          onUpdateProps={state.updateProps}
          onUpdateStyle={state.updateStyle}
          onDeleteNode={state.deleteNode}
          onDuplicateNode={state.duplicateNode}
          siteId={state.page?.siteId ?? ""}
          sitePages={sitePages}
        />
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { height: "100vh", display: "flex", flexDirection: "column", overflow: "hidden" },
  loadingWrap: {
    display: "flex", alignItems: "center", justifyContent: "center",
    height: "100vh", gap: "12px", color: "#666", flexDirection: "column",
  },
  spinner: {
    width: "24px", height: "24px",
    border: "3px solid #e5e5e5", borderTop: "3px solid #2563eb",
    borderRadius: "50%", animation: "spin 1s linear infinite",
  },
  topBar: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "0 20px", height: "48px",
    background: "#1e1e2e", color: "#fff", flexShrink: 0,
  },
  topLeft: { display: "flex", alignItems: "center", gap: "12px" },
  logoLink: { fontWeight: 700, fontSize: "15px", color: "#fff" },
  divider: { color: "#555" },
  pageName: { fontSize: "14px", color: "#ccc" },
  dirtyBadge: {
    fontSize: "10px", padding: "2px 8px", background: "#f59e0b",
    color: "#000", borderRadius: "10px", fontWeight: 600,
  },
  topCenter: { display: "flex", gap: "4px" },
  bpBtn: {
    display: "flex", alignItems: "center", gap: "4px",
    padding: "4px 10px", background: "transparent",
    border: "1px solid transparent", borderRadius: "4px",
    color: "#888", fontSize: "12px", cursor: "pointer",
  },
  bpBtnActive: { background: "#2563eb33", borderColor: "#2563eb", color: "#fff" },
  bpLabel: { textTransform: "capitalize" },
  topRight: { display: "flex", gap: "8px" },
  saveBtn: {
    padding: "5px 20px", background: "#2563eb", color: "#fff",
    border: "none", borderRadius: "5px", fontSize: "13px",
    fontWeight: 600, cursor: "pointer",
  },
  undoBtn: {
    background: "transparent", border: "1px solid #555", borderRadius: "4px",
    color: "#ccc", fontSize: "14px", padding: "2px 8px", cursor: "pointer",
    lineHeight: 1,
  },
  editorBody: { display: "flex", flex: 1, overflow: "hidden" },
};
