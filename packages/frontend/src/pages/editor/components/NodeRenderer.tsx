import React, { useState, useEffect, useRef, useCallback } from "react";
import type { SchemaNode, NodeType } from "@tempflow/shared";
import { WIDGET_REGISTRY } from "@tempflow/shared";
import { InlineTextEditor } from "./InlineTextEditor";
import { DropPreviewPlaceholder } from "./DropPreviewPlaceholder";

type Breakpoint = "desktop" | "tablet" | "mobile";

type DropZone = "before" | "inside" | "after" | "left" | "right" | null;

interface NodeRendererProps {
  node: SchemaNode;
  breakpoint: Breakpoint;
  selectedId: string | null;
  editingNodeId: string | null;
  onSelect: (id: string) => void;
  onStartInlineEdit: (id: string) => void;
  onFinishInlineEdit: (nodeId: string, newText: string) => void;
  onCancelInlineEdit: () => void;
  onInsertChild: (parentId: string, type: NodeType, index: number) => void;
  onInsertBeside: (siblingId: string, type: NodeType, position: "before" | "after") => void;
  onWrapInRow: (targetNodeId: string, type: NodeType, position: "left" | "right") => void;
  onUpdateStyle: (nodeId: string, style: Record<string, string>) => void;
  draggedWidgetType: NodeType | null;
}

/* ── Resize handle positions ── */

type HandlePos = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

const HANDLE_CURSORS: Record<HandlePos, string> = {
  n: "ns-resize", s: "ns-resize", e: "ew-resize", w: "ew-resize",
  ne: "nesw-resize", nw: "nwse-resize", se: "nwse-resize", sw: "nesw-resize",
};

const HANDLE_POSITIONS: Record<HandlePos, React.CSSProperties> = {
  n:  { top: -4, left: "50%", transform: "translateX(-50%)" },
  s:  { bottom: -4, left: "50%", transform: "translateX(-50%)" },
  e:  { right: -4, top: "50%", transform: "translateY(-50%)" },
  w:  { left: -4, top: "50%", transform: "translateY(-50%)" },
  ne: { top: -4, right: -4 },
  nw: { top: -4, left: -4 },
  se: { bottom: -4, right: -4 },
  sw: { bottom: -4, left: -4 },
};

export function NodeRenderer({
  node,
  breakpoint,
  selectedId,
  editingNodeId,
  onSelect,
  onStartInlineEdit,
  onFinishInlineEdit,
  onCancelInlineEdit,
  onInsertChild,
  onInsertBeside,
  onWrapInRow,
  onUpdateStyle,
  draggedWidgetType,
}: NodeRendererProps) {
  const isSelected = node.id === selectedId;
  const isEditing = node.id === editingNodeId;
  const computedStyle = resolveStyle(node, breakpoint);
  const isContainer = WIDGET_REGISTRY[node.type]?.isContainer ?? false;
  const isClickTarget = !isContainer;

  /* ── Drop zone state ── */
  const [dropZone, setDropZone] = useState<DropZone>(null);

  /* ── Resize state ── */
  const elRef = useRef<HTMLDivElement>(null);
  const [resizing, setResizing] = useState(false);
  const [resizeOverlay, setResizeOverlay] = useState<{ width?: number; height?: number } | null>(null);
  const overlayRef = useRef(resizeOverlay);
  overlayRef.current = resizeOverlay;
  const resizeRef = useRef<{
    handle: HandlePos;
    startX: number;
    startY: number;
    startW: number;
    startH: number;
  } | null>(null);

  const handleResizeStart = useCallback((handle: HandlePos, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const el = elRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    resizeRef.current = {
      handle,
      startX: e.clientX,
      startY: e.clientY,
      startW: rect.width,
      startH: rect.height,
    };
    setResizing(true);
  }, []);

  useEffect(() => {
    if (!resizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const r = resizeRef.current;
      if (!r) return;
      const dx = e.clientX - r.startX;
      const dy = e.clientY - r.startY;
      const h = r.handle;

      let newW = r.startW;
      let newH = r.startH;

      if (h.includes("e")) newW = Math.max(20, r.startW + dx);
      if (h.includes("w")) newW = Math.max(20, r.startW - dx);
      if (h.includes("s")) newH = Math.max(20, r.startH + dy);
      if (h.includes("n")) newH = Math.max(20, r.startH - dy);

      const overlay: { width?: number; height?: number } = {};
      if (h.includes("e") || h.includes("w")) overlay.width = Math.round(newW);
      if (h.includes("s") || h.includes("n")) overlay.height = Math.round(newH);
      setResizeOverlay(overlay);
    };

    const handleMouseUp = () => {
      const overlay = overlayRef.current;
      if (overlay) {
        const styleUpdate: Record<string, string> = {};
        if (overlay.width !== undefined) styleUpdate.width = `${overlay.width}px`;
        if (overlay.height !== undefined) styleUpdate.minHeight = `${overlay.height}px`;
        onUpdateStyle(node.id, styleUpdate);
      }
      resizeRef.current = null;
      setResizing(false);
      setResizeOverlay(null);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [resizing, node.id, onUpdateStyle]);

  const content = isEditing && (node.type === "Heading" || node.type === "Text")
    ? (
      <InlineTextEditor
        initialText={String((node.props as Record<string, unknown>).text ?? "")}
        onCommit={(text) => onFinishInlineEdit(node.id, text)}
        onCancel={onCancelInlineEdit}
      />
    )
    : renderNodeContent(node);

  /* ── Universal drag handling: before / inside / after zones ── */

  const detectZone = (e: React.DragEvent): DropZone => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const w = rect.width;
    const h = rect.height;

    // Left/right edges (20% of width) → horizontal placement
    if (x < w * 0.2) return "left";
    if (x > w * 0.8) return "right";

    if (isContainer) {
      // Container: top 25% = before, bottom 25% = after, middle = inside
      if (y < h * 0.25) return "before";
      if (y > h * 0.75) return "after";
      return "inside";
    }
    // Non-container: top 50% = before, bottom 50% = after
    return y < h * 0.5 ? "before" : "after";
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (!e.dataTransfer.types.includes("application/tempflow-widget")) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "copy";
    setDropZone(detectZone(e));
  };

  const handleDragLeave = (e: React.DragEvent) => {
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setDropZone(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const zone = dropZone;
    setDropZone(null);
    const widgetType = e.dataTransfer.getData("application/tempflow-widget") as NodeType;
    if (!widgetType) return;

    if (zone === "inside" && isContainer) {
      // Insert inside this container at the right index
      const index = computeDropIndex(e);
      onInsertChild(node.id, widgetType, index);
    } else if (zone === "left" || zone === "right") {
      onWrapInRow(node.id, widgetType, zone);
    } else if (zone === "before" || zone === "after") {
      onInsertBeside(node.id, widgetType, zone);
    }
  };

  function computeDropIndex(e: React.DragEvent): number {
    const el = e.currentTarget as HTMLElement;
    const children = Array.from(el.children).filter(
      (child) => !(child as HTMLElement).dataset.dropIndicator
    );
    const mouseY = e.clientY;
    for (let i = 0; i < children.length; i++) {
      const rect = children[i].getBoundingClientRect();
      if (mouseY < rect.top + rect.height / 2) return i;
    }
    return children.length;
  }

  /* ── Build inline style with live resize overlay ── */
  const liveStyle: React.CSSProperties = {
    ...computedStyle,
    outline: isSelected
      ? "2px solid #2563eb"
      : dropZone === "inside"
        ? "2px dashed #3b82f6"
        : (dropZone === "left" || dropZone === "right")
          ? "2px dashed #93c5fd"
          : undefined,
    outlineOffset: isSelected ? "-1px" : undefined,
    backgroundColor: dropZone === "inside" ? "#eff6ff" : computedStyle.backgroundColor,
    cursor: isClickTarget ? "pointer" : "default",
    position: "relative" as const,
    zIndex: node.type === "Navbar" ? 40 : undefined,
    minHeight: isContainer && node.children.length === 0 ? "40px" : computedStyle.minHeight,
  };

  // Apply resize overlay dimensions while dragging
  if (resizeOverlay) {
    if (resizeOverlay.width !== undefined) liveStyle.width = `${resizeOverlay.width}px`;
    if (resizeOverlay.height !== undefined) liveStyle.minHeight = `${resizeOverlay.height}px`;
  }

  return (
    <div
      ref={elRef}
      style={liveStyle}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(node.id);
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        if (node.type === "Heading" || node.type === "Text") {
          onStartInlineEdit(node.id);
        }
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drop indicator — BEFORE */}
      {dropZone === "before" && (
        <div data-drop-indicator style={styles.dropLineBefore}>
          {draggedWidgetType && (
            <DropPreviewPlaceholder widgetType={draggedWidgetType} orientation="horizontal" actionLabel="Insert before" />
          )}
        </div>
      )}
      {/* Drop indicator — LEFT */}
      {dropZone === "left" && (
        <div data-drop-indicator style={styles.dropLineLeft}>
          {draggedWidgetType && (
            <DropPreviewPlaceholder widgetType={draggedWidgetType} orientation="vertical" actionLabel="Left" />
          )}
        </div>
      )}
      {/* Drop indicator — RIGHT */}
      {dropZone === "right" && (
        <div data-drop-indicator style={styles.dropLineRight}>
          {draggedWidgetType && (
            <DropPreviewPlaceholder widgetType={draggedWidgetType} orientation="vertical" actionLabel="Right" />
          )}
        </div>
      )}

      {isSelected && !isEditing && (
        <span style={styles.nodeLabel}>{node.type}</span>
      )}
      {dropZone === "inside" && isContainer && node.children.length === 0 && (
        draggedWidgetType ? (
          <div data-drop-indicator style={{ padding: "8px", pointerEvents: "none" }}>
            <DropPreviewPlaceholder widgetType={draggedWidgetType} orientation="horizontal" actionLabel="Drop inside" />
          </div>
        ) : (
          <span style={styles.dropHint}>Drop here</span>
        )
      )}

      {/* Resize handles */}
      {isSelected && !isEditing && (
        <>
          {(Object.keys(HANDLE_POSITIONS) as HandlePos[]).map((pos) => (
            <div
              key={pos}
              onMouseDown={(e) => handleResizeStart(pos, e)}
              style={{
                ...styles.resizeHandle,
                ...HANDLE_POSITIONS[pos],
                cursor: HANDLE_CURSORS[pos],
              }}
            />
          ))}
        </>
      )}

      {/* Size tooltip while resizing */}
      {resizeOverlay && (
        <div style={styles.sizeTooltip}>
          {resizeOverlay.width !== undefined ? `${resizeOverlay.width}` : "—"}
          {" \u00D7 "}
          {resizeOverlay.height !== undefined ? `${resizeOverlay.height}` : "—"}
        </div>
      )}

      {content}
      {node.children.map((child) => (
        <NodeRenderer
          key={child.id}
          node={child}
          breakpoint={breakpoint}
          selectedId={selectedId}
          editingNodeId={editingNodeId}
          onSelect={onSelect}
          onStartInlineEdit={onStartInlineEdit}
          onFinishInlineEdit={onFinishInlineEdit}
          onCancelInlineEdit={onCancelInlineEdit}
          onInsertChild={onInsertChild}
          onInsertBeside={onInsertBeside}
          onWrapInRow={onWrapInRow}
          onUpdateStyle={onUpdateStyle}
          draggedWidgetType={draggedWidgetType}
        />
      ))}

      {/* Drop indicator — AFTER */}
      {dropZone === "after" && (
        <div data-drop-indicator style={styles.dropLineAfter}>
          {draggedWidgetType && (
            <DropPreviewPlaceholder widgetType={draggedWidgetType} orientation="horizontal" actionLabel="Insert after" />
          )}
        </div>
      )}
    </div>
  );
}

function resolveStyle(node: SchemaNode, breakpoint: Breakpoint): React.CSSProperties {
  const base: Record<string, unknown> = {};
  const nodeStyle = node.style as Record<string, unknown>;

  for (const [key, val] of Object.entries(nodeStyle)) {
    if (key === "overrides" || typeof val !== "string") continue;
    base[key] = val;
  }

  if (breakpoint !== "desktop" && nodeStyle.overrides) {
    const overrides = nodeStyle.overrides as Record<string, Record<string, unknown>>;
    const bpOverrides = overrides[breakpoint];
    if (bpOverrides) {
      for (const [key, val] of Object.entries(bpOverrides)) {
        if (typeof val === "string") base[key] = val;
      }
    }
  }

  return base as React.CSSProperties;
}

function renderNodeContent(node: SchemaNode): React.ReactNode {
  const props = node.props as Record<string, unknown>;

  switch (node.type) {
    case "Heading": {
      const level = (props.level as string) ?? "h2";
      return React.createElement(
        level,
        { style: { margin: 0, font: "inherit", fontSize: "inherit", fontWeight: "inherit", color: "inherit" } },
        String(props.text ?? ""),
      );
    }
    case "Text":
      return (
        <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>
          {String(props.text ?? "")}
        </p>
      );
    case "Image":
      return (
        <img
          src={String(props.src ?? "")}
          alt={String(props.alt ?? "")}
          style={{ maxWidth: "100%", display: "block", borderRadius: "inherit" }}
        />
      );
    case "Button":
      return (
        <span style={{ display: "inline-block" }}>
          {String(props.text ?? "Button")}
        </span>
      );
    case "Video":
      return (
        <div style={{ position: "relative", width: "100%", height: "100%" }}>
          <iframe
            src={String(props.url ?? "")}
            title={String(props.title ?? "Video")}
            style={{ width: "100%", height: "100%", border: "none", borderRadius: "inherit" }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
          <div style={{ position: "absolute", inset: 0, zIndex: 1 }} />
        </div>
      );
    case "List": {
      const items = String(props.items ?? "").split("\n").filter(Boolean);
      const Tag = (props.listType === "ol" ? "ol" : "ul") as keyof JSX.IntrinsicElements;
      return (
        <Tag style={{ margin: 0, paddingLeft: "inherit" }}>
          {items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </Tag>
      );
    }
    case "Quote":
      return (
        <blockquote style={{ margin: 0 }}>
          <p style={{ margin: 0 }}>{String(props.text ?? "")}</p>
          {String(props.citation ?? "") && (
            <footer style={{ marginTop: "8px", fontSize: "0.85em", opacity: 0.7, fontStyle: "normal" }}>
              — {String(props.citation)}
            </footer>
          )}
        </blockquote>
      );
    case "Icon":
      return (
        <span role="img" aria-label={String(props.label ?? "icon")}>
          {String(props.emoji ?? "\u2B50")}
        </span>
      );
    case "Badge":
      return (
        <span>{String(props.text ?? "Badge")}</span>
      );
    case "HTML":
      return (
        <div
          dangerouslySetInnerHTML={{ __html: String(props.code ?? "") }}
          style={{ width: "100%" }}
        />
      );
    case "SocialLinks": {
      const links = String(props.links ?? "").split("\n").filter(Boolean);
      const platformIcon = (url: string): string => {
        if (url.includes("facebook")) return "\u{1F1EB}";
        if (url.includes("twitter") || url.includes("x.com")) return "\u{1D54F}";
        if (url.includes("instagram")) return "\u{1F4F7}";
        if (url.includes("linkedin")) return "\u{1F465}";
        if (url.includes("youtube")) return "\u25B6";
        if (url.includes("github")) return "\u{1F4BB}";
        if (url.includes("tiktok")) return "\u266B";
        return "\u{1F517}";
      };
      return (
        <>
          {links.map((link, i) => (
            <a
              key={i}
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: "none", cursor: "pointer" }}
              onClick={(e) => e.preventDefault()}
            >
              {platformIcon(link)}
            </a>
          ))}
        </>
      );
    }
    case "Map":
      return (
        <div style={{ position: "relative", width: "100%", height: "100%" }}>
          <iframe
            src={String(props.embedUrl ?? "")}
            title={String(props.title ?? "Map")}
            style={{ width: "100%", height: "100%", border: "none", borderRadius: "inherit" }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <div style={{ position: "absolute", inset: 0, zIndex: 1 }} />
        </div>
      );
    case "Testimonial": {
      const avatarUrl = String(props.avatar ?? "");
      return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
          {avatarUrl && (
            <img
              src={avatarUrl}
              alt={String(props.name ?? "")}
              style={{ width: "64px", height: "64px", borderRadius: "50%", objectFit: "cover" }}
            />
          )}
          <p style={{ margin: 0, fontStyle: "italic", lineHeight: "1.6", color: "inherit" }}>
            &ldquo;{String(props.text ?? "")}&rdquo;
          </p>
          <div>
            <div style={{ fontWeight: 600, fontSize: "0.95em" }}>{String(props.name ?? "")}</div>
            <div style={{ fontSize: "0.85em", opacity: 0.7 }}>{String(props.role ?? "")}</div>
          </div>
        </div>
      );
    }
    case "PricingCard": {
      const features = String(props.features ?? "").split("\n").filter(Boolean);
      const highlighted = props.highlighted === "true";
      return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
          {highlighted && (
            <span style={{ fontSize: "11px", fontWeight: 700, color: "#2563eb", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Most Popular
            </span>
          )}
          <div style={{ fontSize: "1.2em", fontWeight: 700 }}>{String(props.title ?? "")}</div>
          <div>
            <span style={{ fontSize: "2.5em", fontWeight: 800, lineHeight: 1 }}>{String(props.price ?? "")}</span>
            <span style={{ fontSize: "0.9em", opacity: 0.6 }}>{String(props.period ?? "")}</span>
          </div>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, textAlign: "left", width: "100%" }}>
            {features.map((f, i) => (
              <li key={i} style={{ padding: "6px 0", borderBottom: "1px solid #f0f0f0", fontSize: "0.9em" }}>
                &#10003; {f}
              </li>
            ))}
          </ul>
          <span
            style={{
              display: "inline-block", padding: "10px 24px",
              background: highlighted ? "#2563eb" : "#111", color: "#fff",
              borderRadius: "6px", fontWeight: 600, fontSize: "0.95em",
            }}
          >
            {String(props.ctaText ?? "Get Started")}
          </span>
        </div>
      );
    }
    case "Alert": {
      const variant = String(props.variant ?? "info");
      const colorMap: Record<string, { bg: string; border: string; icon: string }> = {
        info:    { bg: "#eff6ff", border: "#3b82f6", icon: "\u2139\uFE0F" },
        success: { bg: "#f0fdf4", border: "#22c55e", icon: "\u2705" },
        warning: { bg: "#fffbeb", border: "#f59e0b", icon: "\u26A0\uFE0F" },
        error:   { bg: "#fef2f2", border: "#ef4444", icon: "\u274C" },
      };
      const c = colorMap[variant] ?? colorMap.info;
      return (
        <div style={{
          display: "flex", alignItems: "flex-start", gap: "10px",
          background: c.bg, borderLeft: `4px solid ${c.border}`,
          padding: "inherit", borderRadius: "inherit",
        }}>
          <span style={{ fontSize: "1.1em", flexShrink: 0 }}>{c.icon}</span>
          <span style={{ lineHeight: 1.5 }}>{String(props.text ?? "")}</span>
        </div>
      );
    }
    case "Avatar": {
      const size = Number(props.size) || 80;
      return (
        <img
          src={String(props.src ?? "")}
          alt={String(props.alt ?? "")}
          style={{ width: `${size}px`, height: `${size}px`, objectFit: "cover", borderRadius: "inherit", display: "block" }}
        />
      );
    }
    case "Counter":
      return (
        <div>
          <div style={{ fontSize: "2.5em", fontWeight: 800, lineHeight: 1.1, color: "inherit" }}>
            {String(props.value ?? "0")}
          </div>
          <div style={{ fontSize: "0.9em", opacity: 0.7, marginTop: "4px" }}>
            {String(props.label ?? "")}
          </div>
        </div>
      );
    case "Calendar":
      return (
        <CalendarWidget
          events={String(props.events ?? "")}
          defaultView={String(props.defaultView ?? "list")}
          title={String(props.title ?? "Events")}
        />
      );
    case "Countdown":
      return <CountdownWidget targetDate={String(props.targetDate ?? "")} label={String(props.label ?? "")} />;
    case "ProgressBar": {
      const pct = Math.min(100, Math.max(0, Number(props.value) || 0));
      const showPercent = props.showPercent !== "false";
      return (
        <div style={{ width: "100%" }}>
          {String(props.label ?? "") && (
            <div style={{ fontSize: "0.85em", marginBottom: "6px", display: "flex", justifyContent: "space-between" }}>
              <span>{String(props.label)}</span>
              {showPercent && <span style={{ fontWeight: 600 }}>{pct}%</span>}
            </div>
          )}
          <div style={{ width: "100%", height: "10px", backgroundColor: "#e5e7eb", borderRadius: "9999px", overflow: "hidden" }}>
            <div style={{
              width: `${pct}%`, height: "100%",
              background: "linear-gradient(90deg, #2563eb, #3b82f6)",
              borderRadius: "9999px", transition: "width 0.3s ease",
            }} />
          </div>
        </div>
      );
    }
    case "Rating": {
      const val = Number(props.value) || 0;
      const max = Number(props.max) || 5;
      return (
        <>
          {Array.from({ length: max }, (_, i) => (
            <span key={i} style={{ color: i < val ? "#f59e0b" : "#d1d5db" }}>
              {"\u2605"}
            </span>
          ))}
        </>
      );
    }
    case "Table": {
      const headers = String(props.headers ?? "").split("|").filter(Boolean);
      const rows = String(props.rows ?? "").split("\n").filter(Boolean).map((r) => r.split("|"));
      return (
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "inherit" }}>
          {headers.length > 0 && (
            <thead>
              <tr>
                {headers.map((h, i) => (
                  <th key={i} style={{ padding: "10px 12px", textAlign: "left", borderBottom: "2px solid #e5e7eb", fontWeight: 600, backgroundColor: "#f9fafb" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {rows.map((row, ri) => (
              <tr key={ri}>
                {row.map((cell, ci) => (
                  <td key={ci} style={{ padding: "8px 12px", borderBottom: "1px solid #f0f0f0" }}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      );
    }
    case "Accordion": {
      const accItems = String(props.items ?? "").split("\n").filter(Boolean).map((line) => {
        const [title, ...rest] = line.split("|");
        return { title, content: rest.join("|") };
      });
      return (
        <div>
          {accItems.map((item, i) => (
            <details key={i} style={{ borderBottom: i < accItems.length - 1 ? "1px solid #e5e7eb" : "none" }}>
              <summary style={{ padding: "12px 16px", cursor: "pointer", fontWeight: 600, fontSize: "0.95em", listStyle: "none", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                {item.title}
                <span style={{ fontSize: "0.8em", opacity: 0.5 }}>{"\u25BC"}</span>
              </summary>
              <div style={{ padding: "0 16px 12px", fontSize: "0.9em", lineHeight: 1.6, opacity: 0.8 }}>
                {item.content}
              </div>
            </details>
          ))}
        </div>
      );
    }
    case "Tabs":
      return <TabsWidget items={String(props.items ?? "")} />;
    case "Carousel":
      return (
        <CarouselWidget
          items={String(props.items ?? "")}
          speed={Number(props.speed) || 3}
          visibleCount={Number(props.visibleCount) || 4}
          autoPlay={props.autoPlay !== "false"}
        />
      );
    case "ImageSlider":
      return (
        <ImageSliderWidget
          items={String(props.items ?? "")}
          speed={Number(props.speed) || 5}
          autoPlay={props.autoPlay !== "false"}
          transition={String(props.transition ?? "fade")}
          showDots={props.showDots !== "false"}
          showArrows={props.showArrows !== "false"}
        />
      );
    case "Navbar":
      return (
        <NavbarWidget
          variant={String(props.variant ?? "classic")}
          logo={String(props.logo ?? "Tempflow")}
          logoType={String(props.logoType ?? "text")}
          bgImage={String(props.bgImage ?? "")}
          topBarText={String(props.topBarText ?? "")}
          links={String(props.links ?? "")}
        />
      );
    case "Divider":
      return <hr style={{ border: "none", borderTop: "1px solid #ccc", width: "100%", margin: 0 }} />;
    case "Spacer":
      return null;
    default:
      return null;
  }
}

/* ── Calendar mini-component ── */

/* ── Event Calendar types + helpers ── */

interface CalendarEvent {
  title: string;
  startDate: string;
  endDate: string;
  time: string;
  location: string;
  description: string;
  imageUrl: string;
}

function parseEvents(raw: string): CalendarEvent[] {
  return raw
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [title, startDate, endDate, time, location, description, imageUrl] = line.split("|");
      return {
        title: (title ?? "").trim(),
        startDate: (startDate ?? "").trim(),
        endDate: (endDate ?? "").trim(),
        time: (time ?? "").trim(),
        location: (location ?? "").trim(),
        description: (description ?? "").trim(),
        imageUrl: (imageUrl ?? "").trim(),
      };
    })
    .filter((e) => e.title && e.startDate && !isNaN(new Date(e.startDate + "T00:00:00").getTime()));
}

function formatDateRange(startDate: string, endDate: string): string {
  const start = new Date(startDate + "T00:00:00");
  const opts: Intl.DateTimeFormatOptions = { month: "long", day: "numeric", year: "numeric" };
  const startStr = start.toLocaleDateString("en-US", opts);
  if (!endDate || endDate === startDate) return startStr;
  const end = new Date(endDate + "T00:00:00");
  if (end < start) return startStr;
  if (start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()) {
    return `${start.toLocaleDateString("en-US", { month: "long" })} ${start.getDate()}\u2013${end.getDate()}, ${start.getFullYear()}`;
  }
  return `${startStr} \u2013 ${end.toLocaleDateString("en-US", opts)}`;
}

function groupEventsByMonth(events: CalendarEvent[]): [string, CalendarEvent[]][] {
  const groups = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    const d = new Date(event.startDate + "T00:00:00");
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(event);
  }
  return [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}

function CalendarWidget({
  events: eventsRaw,
  defaultView,
  title,
}: {
  events: string;
  defaultView: string;
  title: string;
}) {
  const [view, setView] = useState<"list" | "month">(defaultView === "month" ? "month" : "list");
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [expandedDay, setExpandedDay] = useState<number | null>(null);

  useEffect(() => {
    setView(defaultView === "month" ? "month" : "list");
  }, [defaultView]);

  const allEvents = parseEvents(eventsRaw);
  const sorted = [...allEvents].sort(
    (a, b) => new Date(a.startDate + "T00:00:00").getTime() - new Date(b.startDate + "T00:00:00").getTime(),
  );

  // Events that overlap the current month (for month grid)
  const monthStart = new Date(currentYear, currentMonth, 1);
  const monthEnd = new Date(currentYear, currentMonth + 1, 0);
  const monthEvents = allEvents.filter((e) => {
    const s = new Date(e.startDate + "T00:00:00");
    const en = e.endDate ? new Date(e.endDate + "T00:00:00") : s;
    return s <= monthEnd && en >= monthStart;
  });

  // Days in month that have events
  const eventDays = new Set<number>();
  monthEvents.forEach((e) => {
    const s = new Date(e.startDate + "T00:00:00");
    const en = e.endDate ? new Date(e.endDate + "T00:00:00") : s;
    const loopStart = new Date(Math.max(s.getTime(), monthStart.getTime()));
    const loopEnd = new Date(Math.min(en.getTime(), monthEnd.getTime()));
    for (let d = new Date(loopStart); d <= loopEnd; d.setDate(d.getDate() + 1)) {
      eventDays.add(d.getDate());
    }
  });

  const navigateMonth = (delta: number) => {
    let m = currentMonth + delta;
    let y = currentYear;
    if (m > 11) { m = 0; y++; }
    if (m < 0) { m = 11; y--; }
    setCurrentMonth(m);
    setCurrentYear(y);
    setSelectedIdx(null);
    setExpandedDay(null);
  };

  const monthName = new Date(currentYear, currentMonth).toLocaleString("default", { month: "long" });
  const selectedEvent = selectedIdx !== null ? allEvents[selectedIdx] : null;

  if (allEvents.length === 0) {
    return (
      <div style={{ padding: "40px 24px", textAlign: "center", color: "#999", fontSize: "14px" }}>
        No events configured. Use the inspector to add events.
      </div>
    );
  }

  return (
    <div style={{ width: "100%" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "2px solid #e5e7eb" }}>
        <div style={{ fontWeight: 700, fontSize: "1.15em" }}>{title}</div>
        <div style={{ display: "flex", gap: "2px" }}>
          {(["list", "month"] as const).map((v) => (
            <button
              key={v}
              onClick={(e) => { e.stopPropagation(); setView(v); setSelectedIdx(null); setExpandedDay(null); }}
              style={{
                padding: "4px 12px", fontSize: "0.8em", fontWeight: 600, cursor: "pointer",
                border: "1px solid #ddd", borderRadius: "4px", textTransform: "uppercase",
                background: view === v ? "#2563eb" : "#fff",
                color: view === v ? "#fff" : "#666",
              }}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Month navigation */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0" }}>
        <button onClick={(e) => { e.stopPropagation(); navigateMonth(-1); }} style={calNavBtn}>&lsaquo;</button>
        <span style={{ fontWeight: 700, fontSize: "1em", textTransform: "uppercase", letterSpacing: "0.03em" }}>
          {monthName} {currentYear}
        </span>
        <button onClick={(e) => { e.stopPropagation(); navigateMonth(1); }} style={calNavBtn}>&rsaquo;</button>
      </div>

      {/* ── LIST VIEW ── */}
      {view === "list" && (
        <div>
          {groupEventsByMonth(sorted).map(([key, events]) => {
            const [y, m] = key.split("-").map(Number);
            const groupLabel = new Date(y, m - 1).toLocaleString("default", { month: "long", year: "numeric" });
            return (
              <div key={key}>
                <div style={{ fontWeight: 700, fontSize: "0.95em", textTransform: "uppercase", textAlign: "center", padding: "16px 0 8px", borderBottom: "3px solid #2563eb", marginBottom: "8px" }}>
                  {groupLabel}
                </div>
                {events.map((event) => {
                  const globalIdx = allEvents.indexOf(event);
                  const s = new Date(event.startDate + "T00:00:00");
                  const en = event.endDate ? new Date(event.endDate + "T00:00:00") : s;
                  const dateShort = s.getDate().toString().padStart(2, "0") +
                    (event.endDate && event.endDate !== event.startDate
                      ? ` - ${en.getDate().toString().padStart(2, "0")} ${en.toLocaleDateString("en-US", { month: "short" }).toUpperCase()}`
                      : ` ${s.toLocaleDateString("en-US", { month: "short" }).toUpperCase()}`);
                  return (
                    <div
                      key={globalIdx}
                      onClick={(e) => { e.stopPropagation(); setSelectedIdx(globalIdx); }}
                      style={{ display: "flex", gap: "16px", padding: "16px 8px", borderBottom: "1px solid #f0f0f0", cursor: "pointer" }}
                    >
                      {event.imageUrl && (
                        <img src={event.imageUrl} alt={event.title}
                          style={{ width: "120px", height: "80px", objectFit: "cover", borderRadius: "8px", flexShrink: 0 }} />
                      )}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: "1em", marginBottom: "4px" }}>{event.title}</div>
                        {event.description && (
                          <div style={{ fontSize: "0.85em", color: "#555", marginBottom: "6px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {event.description}
                          </div>
                        )}
                      </div>
                      <div style={{ flexShrink: 0, textAlign: "right", fontSize: "0.8em", minWidth: "90px" }}>
                        <div style={{ fontWeight: 600, color: "#333" }}>{dateShort}</div>
                        {event.time && <div style={{ color: "#16a34a", marginTop: "2px" }}>{event.time}</div>}
                        {event.location && <div style={{ color: "#888", marginTop: "4px", fontSize: "0.9em" }}>{event.location}</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}

      {/* ── MONTH VIEW ── */}
      {view === "month" && (() => {
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        const firstDay = new Date(currentYear, currentMonth, 1).getDay();
        const dayCells: (number | null)[] = Array(firstDay).fill(null);
        for (let d = 1; d <= daysInMonth; d++) dayCells.push(d);
        return (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px", textAlign: "center" }}>
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                <div key={d} style={{ fontSize: "0.75em", fontWeight: 600, padding: "6px 0", color: "#888" }}>{d}</div>
              ))}
              {dayCells.map((d, i) => {
                const hasEvents = d !== null && eventDays.has(d);
                const isExpanded = d !== null && expandedDay === d;
                return (
                  <div
                    key={i}
                    onClick={hasEvents ? (e) => { e.stopPropagation(); setExpandedDay(isExpanded ? null : d); } : undefined}
                    style={{
                      padding: "6px 2px", fontSize: "0.85em", borderRadius: "4px",
                      cursor: hasEvents ? "pointer" : "default", position: "relative",
                      background: isExpanded ? "#eff6ff" : "transparent",
                      fontWeight: isExpanded ? 700 : 400,
                    }}
                  >
                    {d ?? ""}
                    {hasEvents && (
                      <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#2563eb", margin: "2px auto 0" }} />
                    )}
                  </div>
                );
              })}
            </div>
            {/* Events for expanded day */}
            {expandedDay !== null && (() => {
              const dayDate = new Date(currentYear, currentMonth, expandedDay);
              const dayEvents = monthEvents.filter((e) => {
                const s = new Date(e.startDate + "T00:00:00");
                const en = e.endDate ? new Date(e.endDate + "T00:00:00") : s;
                return dayDate >= s && dayDate <= en;
              });
              return (
                <div style={{ borderTop: "2px solid #2563eb", marginTop: "8px", padding: "8px 0" }}>
                  <div style={{ fontSize: "0.85em", fontWeight: 600, color: "#2563eb", marginBottom: "6px" }}>
                    {dayDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                  </div>
                  {dayEvents.map((event) => {
                    const globalIdx = allEvents.indexOf(event);
                    return (
                      <div
                        key={globalIdx}
                        onClick={(e) => { e.stopPropagation(); setSelectedIdx(globalIdx); }}
                        style={{ padding: "8px", cursor: "pointer", borderRadius: "6px", marginBottom: "4px", background: "#f9fafb", border: "1px solid #e5e7eb" }}
                      >
                        <div style={{ fontWeight: 600, fontSize: "0.9em" }}>{event.title}</div>
                        {event.time && <div style={{ fontSize: "0.8em", color: "#16a34a" }}>{event.time}</div>}
                        {event.location && <div style={{ fontSize: "0.8em", color: "#888" }}>{event.location}</div>}
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        );
      })()}

      {/* ── EVENT DETAIL PANEL ── */}
      {selectedEvent && (
        <div style={{ padding: "16px", borderTop: "2px solid #2563eb", marginTop: "12px", background: "#f9fafb", borderRadius: "8px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <h3 style={{ margin: 0, fontSize: "1.15em", fontWeight: 700, color: "#2563eb" }}>{selectedEvent.title}</h3>
            <button
              onClick={(e) => { e.stopPropagation(); setSelectedIdx(null); }}
              style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.3em", color: "#888", padding: "0 4px", lineHeight: 1 }}
            >
              &times;
            </button>
          </div>
          {selectedEvent.imageUrl && (
            <img src={selectedEvent.imageUrl} alt={selectedEvent.title}
              style={{ width: "100%", maxHeight: "200px", objectFit: "cover", borderRadius: "8px", marginTop: "12px" }} />
          )}
          <div style={{ marginTop: "12px", display: "flex", flexWrap: "wrap", gap: "16px", fontSize: "0.9em", padding: "12px", background: "#fff", borderRadius: "6px", border: "1px solid #e5e7eb" }}>
            <div>
              <div style={{ fontSize: "0.8em", fontWeight: 600, color: "#888", textTransform: "uppercase" }}>Date</div>
              <div style={{ fontWeight: 600 }}>{formatDateRange(selectedEvent.startDate, selectedEvent.endDate)}</div>
            </div>
            {selectedEvent.time && (
              <div>
                <div style={{ fontSize: "0.8em", fontWeight: 600, color: "#888", textTransform: "uppercase" }}>Time</div>
                <div style={{ fontWeight: 600 }}>{selectedEvent.time}</div>
              </div>
            )}
            {selectedEvent.location && (
              <div>
                <div style={{ fontSize: "0.8em", fontWeight: 600, color: "#888", textTransform: "uppercase" }}>Location</div>
                <div style={{ fontWeight: 600 }}>{selectedEvent.location}</div>
              </div>
            )}
          </div>
          {selectedEvent.description && (
            <p style={{ margin: "12px 0 0", fontSize: "0.9em", lineHeight: 1.6, color: "#333" }}>{selectedEvent.description}</p>
          )}
        </div>
      )}
    </div>
  );
}

const calNavBtn: React.CSSProperties = {
  background: "none", border: "1px solid #ddd", borderRadius: "4px",
  width: "28px", height: "28px", cursor: "pointer", fontSize: "1.1em",
  fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center",
  color: "#333", padding: 0,
};

/* ── Countdown mini-component ── */

function CountdownWidget({ targetDate, label }: { targetDate: string; label: string }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const target = new Date(targetDate).getTime();
  const diff = Math.max(0, target - now);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);

  const units = [
    { v: days, l: "Days" }, { v: hours, l: "Hours" },
    { v: minutes, l: "Min" }, { v: seconds, l: "Sec" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px", width: "100%" }}>
      {label && <div style={{ fontSize: "0.9em", opacity: 0.7 }}>{label}</div>}
      <div style={{ display: "flex", gap: "inherit", justifyContent: "center" }}>
        {units.map((u) => (
          <div key={u.l} style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: "52px" }}>
            <span style={{ fontSize: "2em", fontWeight: 800, lineHeight: 1 }}>
              {String(u.v).padStart(2, "0")}
            </span>
            <span style={{ fontSize: "0.7em", opacity: 0.6, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              {u.l}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Tabs mini-component ── */

function TabsWidget({ items }: { items: string }) {
  const [active, setActive] = useState(0);
  const parsed = items.split("\n").filter(Boolean).map((line) => {
    const [title, ...rest] = line.split("|");
    return { title, content: rest.join("|") };
  });

  return (
    <div>
      <div style={{ display: "flex", borderBottom: "2px solid #e5e7eb" }}>
        {parsed.map((tab, i) => (
          <button
            key={i}
            onClick={(e) => { e.stopPropagation(); setActive(i); }}
            style={{
              padding: "10px 16px", background: "none", border: "none",
              borderBottom: i === active ? "2px solid #2563eb" : "2px solid transparent",
              marginBottom: "-2px", cursor: "pointer",
              fontWeight: i === active ? 600 : 400,
              color: i === active ? "#2563eb" : "#666",
              fontSize: "0.9em",
            }}
          >
            {tab.title}
          </button>
        ))}
      </div>
      <div style={{ padding: "16px", fontSize: "0.9em", lineHeight: 1.6 }}>
        {parsed[active]?.content ?? ""}
      </div>
    </div>
  );
}

/* ── Carousel mini-component ── */

function CarouselWidget({
  items,
  speed,
  visibleCount,
  autoPlay,
}: {
  items: string;
  speed: number;
  visibleCount: number;
  autoPlay: boolean;
}) {
  const parsed = items
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [src, ...rest] = line.split("|");
      return { src: src.trim(), alt: rest.join("|").trim() || "image" };
    });

  const [offset, setOffset] = useState(0);
  const count = parsed.length;
  const safeVisible = Math.min(visibleCount, count) || 1;

  // Auto-advance
  useEffect(() => {
    if (!autoPlay || count <= safeVisible) return;
    const id = setInterval(() => {
      setOffset((prev) => (prev + 1) % count);
    }, speed * 1000);
    return () => clearInterval(id);
  }, [autoPlay, speed, count, safeVisible]);

  if (count === 0) {
    return (
      <div style={{ padding: "24px", textAlign: "center", color: "#999", fontSize: "14px" }}>
        No carousel items. Edit props to add images.
      </div>
    );
  }

  // Build the visible window (wrapping around)
  const visibleItems: typeof parsed = [];
  for (let i = 0; i < safeVisible; i++) {
    visibleItems.push(parsed[(offset + i) % count]);
  }

  return (
    <div
      style={{ width: "100%", position: "relative" }}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${safeVisible}, 1fr)`,
          gap: "16px",
          alignItems: "center",
          width: "100%",
        }}
      >
        {visibleItems.map((item, i) => (
          <div
            key={`${offset}-${i}`}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "12px",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              background: "#fff",
              minHeight: "80px",
            }}
          >
            <img
              src={item.src}
              alt={item.alt}
              style={{
                maxWidth: "100%",
                maxHeight: "80px",
                objectFit: "contain",
              }}
            />
          </div>
        ))}
      </div>

      {/* Nav arrows */}
      {count > safeVisible && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setOffset((prev) => (prev - 1 + count) % count);
            }}
            style={{
              ...carouselNavStyle,
              left: -12,
            }}
          >
            &#8249;
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setOffset((prev) => (prev + 1) % count);
            }}
            style={{
              ...carouselNavStyle,
              right: -12,
            }}
          >
            &#8250;
          </button>
        </>
      )}

      {/* Dots indicator */}
      {count > safeVisible && (
        <div style={{ display: "flex", justifyContent: "center", gap: "6px", marginTop: "12px" }}>
          {Array.from({ length: count }, (_, i) => (
            <span
              key={i}
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: i === offset % count ? "#2563eb" : "#d1d5db",
                transition: "background 0.2s",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

const carouselNavStyle: React.CSSProperties = {
  position: "absolute",
  top: "50%",
  transform: "translateY(-50%)",
  width: "28px",
  height: "28px",
  borderRadius: "50%",
  background: "#fff",
  border: "1px solid #ddd",
  boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
  cursor: "pointer",
  fontSize: "16px",
  fontWeight: 700,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  lineHeight: 1,
  color: "#333",
  padding: 0,
  zIndex: 5,
};

/* ── ImageSlider mini-component ── */

interface SliderSlide {
  imageUrl: string;
  alt: string;
  caption: string;
}

function parseSliderItems(raw: string): SliderSlide[] {
  return raw.split("\n").filter(Boolean).map((line) => {
    const [imageUrl = "", alt = "", caption = ""] = line.split("|");
    return { imageUrl: imageUrl.trim(), alt: alt.trim(), caption: caption.trim() };
  });
}

function ImageSliderWidget({
  items,
  speed,
  autoPlay,
  transition,
  showDots,
  showArrows,
}: {
  items: string;
  speed: number;
  autoPlay: boolean;
  transition: string;
  showDots: boolean;
  showArrows: boolean;
}) {
  const slides = parseSliderItems(items);
  const [activeIndex, setActiveIndex] = useState(0);
  const count = slides.length;

  useEffect(() => {
    if (!autoPlay || count <= 1) return;
    const id = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, speed * 1000);
    return () => clearInterval(id);
  }, [autoPlay, speed, count]);

  useEffect(() => {
    if (activeIndex >= count && count > 0) setActiveIndex(0);
  }, [count, activeIndex]);

  if (count === 0) {
    return (
      <div style={{ padding: "40px", textAlign: "center", color: "#999", fontSize: "14px" }}>
        No slides. Use the inspector to add images.
      </div>
    );
  }

  const goTo = (idx: number) => setActiveIndex(((idx % count) + count) % count);

  const isFade = transition === "fade";

  return (
    <div style={{ width: "100%", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "relative", width: "100%", minHeight: "200px" }}>
        {isFade ? (
          slides.map((slide, i) => (
            <div
              key={i}
              style={{
                position: i === 0 ? "relative" : "absolute",
                top: 0, left: 0, width: "100%", height: i === 0 ? "auto" : "100%",
                opacity: i === activeIndex ? 1 : 0,
                transition: "opacity 0.6s ease-in-out",
                zIndex: i === activeIndex ? 1 : 0,
              }}
            >
              <img src={slide.imageUrl} alt={slide.alt} style={{ width: "100%", display: "block", objectFit: "cover" }} />
              {slide.caption && <div style={sliderCaptionStyle}>{slide.caption}</div>}
            </div>
          ))
        ) : (
          <div
            style={{
              display: "flex",
              transition: "transform 0.5s ease-in-out",
              transform: `translateX(-${activeIndex * 100}%)`,
            }}
          >
            {slides.map((slide, i) => (
              <div key={i} style={{ minWidth: "100%", flexShrink: 0, position: "relative" }}>
                <img src={slide.imageUrl} alt={slide.alt} style={{ width: "100%", display: "block", objectFit: "cover" }} />
                {slide.caption && <div style={sliderCaptionStyle}>{slide.caption}</div>}
              </div>
            ))}
          </div>
        )}
      </div>

      {showArrows && count > 1 && (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); goTo(activeIndex - 1); }}
            style={{ ...sliderArrowStyle, left: "12px" }}
          >
            &#8249;
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); goTo(activeIndex + 1); }}
            style={{ ...sliderArrowStyle, right: "12px" }}
          >
            &#8250;
          </button>
        </>
      )}

      {showDots && count > 1 && (
        <div style={{ position: "absolute", bottom: "16px", left: "50%", transform: "translateX(-50%)", display: "flex", gap: "8px", zIndex: 5 }}>
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={(e) => { e.stopPropagation(); goTo(i); }}
              style={{
                width: "10px", height: "10px", borderRadius: "50%",
                border: "2px solid #fff", padding: 0, cursor: "pointer",
                background: i === activeIndex ? "#fff" : "rgba(255,255,255,0.4)",
                transition: "background 0.2s",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

const sliderArrowStyle: React.CSSProperties = {
  position: "absolute", top: "50%", transform: "translateY(-50%)",
  width: "36px", height: "36px", borderRadius: "50%",
  background: "rgba(0,0,0,0.4)", border: "none", color: "#fff",
  fontSize: "20px", fontWeight: 700, cursor: "pointer",
  display: "flex", alignItems: "center", justifyContent: "center",
  zIndex: 5, lineHeight: 1, padding: 0,
};

const sliderCaptionStyle: React.CSSProperties = {
  position: "absolute", bottom: 0, left: 0, right: 0,
  background: "rgba(0,0,0,0.5)", color: "#fff",
  padding: "12px 16px", fontSize: "0.95em", fontWeight: 500,
};

/* ── Navbar mini-component ── */

interface NavLink {
  label: string;
  href: string;
  children: { label: string; href: string }[];
}

function parseNavLinks(raw: string): NavLink[] {
  return raw.split("\n").filter(Boolean).map((line) => {
    const [label = "", href = "", subRaw = ""] = line.split("|");
    const children = subRaw
      ? subRaw.split(",").filter(Boolean).map((pair) => {
          const [sublabel = "", subhref = ""] = pair.split(">");
          return { label: sublabel.trim(), href: subhref.trim() };
        })
      : [];
    return { label: label.trim(), href: href.trim(), children };
  });
}

function NavbarWidget({
  variant,
  logo,
  logoType,
  bgImage,
  topBarText,
  links: linksRaw,
}: {
  variant: string;
  logo: string;
  logoType: string;
  bgImage: string;
  topBarText: string;
  links: string;
}) {
  const links = parseNavLinks(linksRaw);
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Background image style applied to the wrapper
  const bgStyle: React.CSSProperties = bgImage
    ? { backgroundImage: `url(${bgImage})`, backgroundSize: "cover", backgroundPosition: "center" }
    : {};

  // Inject responsive CSS once
  useEffect(() => {
    const id = "tf-nav-responsive";
    if (document.getElementById(id)) return;
    const style = document.createElement("style");
    style.id = id;
    style.textContent = `
      @media (max-width: 768px) {
        .tf-nav-desktop-links { display: none !important; }
        .tf-nav-hamburger { display: block !important; }
        .tf-nav-mobile-panel { display: flex !important; }
        .tf-nav-elevated-center { width: 56px !important; height: 56px !important; margin: 0 12px !important; }
        .tf-nav-elevated-center span { font-size: 0.7em !important; }
        .tf-nav-elevated-center img { width: 48px !important; height: 48px !important; }
      }
    `;
    document.head.appendChild(style);
  }, []);

  const logoEl = logoType === "image" && logo
    ? <img src={logo} alt="Logo" style={{ height: "36px", objectFit: "contain" }} />
    : <span style={{ fontWeight: 700, fontSize: "1.2em" }}>{logo || "Logo"}</span>;

  // Hamburger button for mobile
  const hamburgerBtn = (
    <button
      onClick={(e) => { e.stopPropagation(); setMobileOpen(!mobileOpen); }}
      style={{
        display: "none", background: "none", border: "none", cursor: "pointer",
        fontSize: "24px", lineHeight: 1, padding: "4px 8px", color: "inherit",
      }}
      className="tf-nav-hamburger"
    >
      {mobileOpen ? "\u2715" : "\u2630"}
    </button>
  );

  // Mobile dropdown panel for links (used by all variants)
  const mobilePanel = (isDark = false) => mobileOpen ? (
    <div style={{
      display: "none", flexDirection: "column",
      borderTop: isDark ? "1px solid #374151" : "1px solid #e5e7eb",
      marginTop: "8px", paddingTop: "8px", width: "100%",
    }} className="tf-nav-mobile-panel">
      {links.map((link, idx) => (
        <div key={idx}>
          <a
            href={link.href}
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
            style={{
              display: "block", padding: "10px 12px", textDecoration: "none",
              color: isDark ? "#e5e7eb" : "inherit", fontWeight: 500, fontSize: "0.95em",
            }}
          >
            {link.label}
          </a>
          {link.children.length > 0 && (
            <div style={{ paddingLeft: "24px" }}>
              {link.children.map((child, ci) => (
                <a
                  key={ci}
                  href={child.href}
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                  style={{
                    display: "block", padding: "6px 12px", textDecoration: "none",
                    color: isDark ? "#9ca3af" : "#666", fontSize: "0.85em",
                  }}
                >
                  {child.label}
                </a>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  ) : null;

  const renderLink = (link: NavLink, idx: number) => {
    const hasSub = link.children.length > 0;
    return (
      <div
        key={idx}
        style={{ position: "relative" }}
        onMouseEnter={() => hasSub && setOpenDropdown(idx)}
        onMouseLeave={() => hasSub && setOpenDropdown(null)}
      >
        <a
          href={link.href}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
          style={{
            textDecoration: "none", color: "inherit",
            padding: "8px 12px", fontSize: "0.9em", fontWeight: 500,
            display: "inline-flex", alignItems: "center", gap: "4px",
            whiteSpace: "nowrap",
          }}
        >
          {link.label}
          {hasSub && <span style={{ fontSize: "0.7em" }}>&#9660;</span>}
        </a>
        {hasSub && openDropdown === idx && (
          <div style={navDropdownStyle}>
            {link.children.map((child, ci) => (
              <a
                key={ci}
                href={child.href}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                style={navDropdownItemStyle}
              >
                {child.label}
              </a>
            ))}
          </div>
        )}
      </div>
    );
  };

  // Helper: render link for dark-themed variants
  const renderLinkDark = (link: NavLink, idx: number) => {
    const hasSub = link.children.length > 0;
    return (
      <div
        key={idx}
        style={{ position: "relative" }}
        onMouseEnter={() => hasSub && setOpenDropdown(idx)}
        onMouseLeave={() => hasSub && setOpenDropdown(null)}
      >
        <a
          href={link.href}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
          style={{
            textDecoration: "none", color: "#e5e7eb",
            padding: "8px 14px", fontSize: "0.85em", fontWeight: 600,
            display: "inline-flex", alignItems: "center", gap: "4px",
            whiteSpace: "nowrap", letterSpacing: "0.03em", textTransform: "uppercase",
          }}
        >
          {link.label}
          {hasSub && <span style={{ fontSize: "0.65em", opacity: 0.7 }}>&#9660;</span>}
        </a>
        {hasSub && openDropdown === idx && (
          <div style={{ ...navDropdownStyle, background: "#1f2937", border: "1px solid #374151" }}>
            {link.children.map((child, ci) => (
              <a
                key={ci}
                href={child.href}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                style={{ ...navDropdownItemStyle, color: "#d1d5db" }}
              >
                {child.label}
              </a>
            ))}
          </div>
        )}
      </div>
    );
  };

  if (variant === "classic") {
    return (
      <div style={{ display: "flex", alignItems: "center", width: "100%", justifyContent: "space-between", flexWrap: "wrap", ...bgStyle }}>
        <div>{logoEl}</div>
        <div className="tf-nav-desktop-links" style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          {links.map(renderLink)}
        </div>
        {hamburgerBtn}
        {mobilePanel()}
      </div>
    );
  }

  if (variant === "centered") {
    const mid = Math.ceil(links.length / 2);
    const leftLinks = links.slice(0, mid);
    const rightLinks = links.slice(mid);
    return (
      <div style={{ display: "flex", alignItems: "center", width: "100%", justifyContent: "center", gap: "16px", flexWrap: "wrap", ...bgStyle }}>
        <div className="tf-nav-desktop-links" style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          {leftLinks.map(renderLink)}
        </div>
        <div style={{ margin: "0 16px" }}>{logoEl}</div>
        <div className="tf-nav-desktop-links" style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          {rightLinks.map((link, i) => renderLink(link, mid + i))}
        </div>
        {hamburgerBtn}
        {mobilePanel()}
      </div>
    );
  }

  if (variant === "elevated") {
    const mid = Math.ceil(links.length / 2);
    const leftLinks = links.slice(0, mid);
    const rightLinks = links.slice(mid);
    const elevatedLogo = logoType === "image" && logo
      ? <img src={logo} alt="Logo" style={{ width: "72px", height: "72px", objectFit: "contain", borderRadius: "50%" }} />
      : <span style={{ fontWeight: 800, fontSize: "1em", color: "#fff", textAlign: "center", lineHeight: 1.1 }}>{logo || "Logo"}</span>;

    return (
      <div style={{ width: "100%", position: "relative", ...bgStyle }}>
        {/* Top accent line */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "2px", background: "linear-gradient(90deg, transparent 0%, #3b82f6 30%, #3b82f6 70%, transparent 100%)" }} />
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "center", width: "100%",
          background: bgImage ? "rgba(17,24,39,0.85)" : "#111827", padding: "10px 24px", position: "relative", minHeight: "48px",
          flexWrap: "wrap",
        }}>
          {/* Left links */}
          <div className="tf-nav-desktop-links" style={{ display: "flex", alignItems: "center", gap: "2px", flex: 1, justifyContent: "flex-end" }}>
            {leftLinks.map(renderLinkDark)}
          </div>
          {/* Center badge / logo */}
          <div className="tf-nav-elevated-center" style={{
            width: "88px", height: "88px", borderRadius: "50%",
            background: "radial-gradient(circle, #1e293b 60%, #111827 100%)",
            border: "3px solid #3b82f6",
            boxShadow: "0 0 16px rgba(59,130,246,0.5), 0 0 32px rgba(59,130,246,0.2)",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 24px", flexShrink: 0, zIndex: 2, position: "relative",
          }}>
            {elevatedLogo}
          </div>
          {/* Right links */}
          <div className="tf-nav-desktop-links" style={{ display: "flex", alignItems: "center", gap: "2px", flex: 1, justifyContent: "flex-start" }}>
            {rightLinks.map((link, i) => renderLinkDark(link, mid + i))}
          </div>
          <div className="tf-nav-hamburger" style={{ display: "none", color: "#fff" }}>
            <button
              onClick={(e) => { e.stopPropagation(); setMobileOpen(!mobileOpen); }}
              style={{
                background: "none", border: "none", cursor: "pointer",
                fontSize: "24px", lineHeight: 1, padding: "4px 8px", color: "#fff",
              }}
            >
              {mobileOpen ? "\u2715" : "\u2630"}
            </button>
          </div>
          {mobilePanel(true)}
        </div>
        {/* Bottom accent line */}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "2px", background: "linear-gradient(90deg, transparent 0%, #3b82f6 30%, #3b82f6 70%, transparent 100%)" }} />
      </div>
    );
  }

  if (variant === "split") {
    const mainLinks = links.slice(0, -1);
    const ctaLink = links.length > 1 ? links[links.length - 1] : null;
    return (
      <div style={{ display: "flex", alignItems: "center", width: "100%", justifyContent: "space-between", flexWrap: "wrap", ...bgStyle }}>
        <div>{logoEl}</div>
        <div className="tf-nav-desktop-links" style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          {mainLinks.map(renderLink)}
          {ctaLink && (
            <a
              href={ctaLink.href}
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
              style={{
                textDecoration: "none", padding: "8px 20px",
                background: "#2563eb", color: "#fff", borderRadius: "6px",
                fontWeight: 600, fontSize: "0.85em", whiteSpace: "nowrap", marginLeft: "8px",
              }}
            >
              {ctaLink.label}
            </a>
          )}
        </div>
        {hamburgerBtn}
        {mobilePanel()}
      </div>
    );
  }

  if (variant === "stacked") {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%", gap: "8px", ...bgStyle }}>
        <div>{logoEl}</div>
        <div style={{ display: "flex", alignItems: "center", gap: "4px", flexWrap: "wrap", justifyContent: "center" }}>
          {links.map(renderLink)}
        </div>
      </div>
    );
  }

  if (variant === "transparent") {
    return (
      <div style={{
        display: "flex", alignItems: "center", width: "100%", justifyContent: "space-between",
        background: "rgba(0,0,0,0.3)", backdropFilter: "blur(8px)",
        padding: "12px 24px", borderRadius: "0", flexWrap: "wrap",
        ...bgStyle,
      }}>
        <div style={{ color: "#fff" }}>
          {logoType === "image" && logo
            ? <img src={logo} alt="Logo" style={{ height: "36px", objectFit: "contain" }} />
            : <span style={{ fontWeight: 700, fontSize: "1.2em", color: "#fff" }}>{logo || "Logo"}</span>}
        </div>
        <div className="tf-nav-desktop-links" style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          {links.map((link, idx) => {
            const hasSub = link.children.length > 0;
            return (
              <div
                key={idx}
                style={{ position: "relative" }}
                onMouseEnter={() => hasSub && setOpenDropdown(idx)}
                onMouseLeave={() => hasSub && setOpenDropdown(null)}
              >
                <a
                  href={link.href}
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                  style={{
                    textDecoration: "none", color: "#fff",
                    padding: "8px 12px", fontSize: "0.9em", fontWeight: 500,
                    display: "inline-flex", alignItems: "center", gap: "4px",
                    whiteSpace: "nowrap",
                  }}
                >
                  {link.label}
                  {hasSub && <span style={{ fontSize: "0.7em" }}>&#9660;</span>}
                </a>
                {hasSub && openDropdown === idx && (
                  <div style={{ ...navDropdownStyle, background: "rgba(0,0,0,0.8)", border: "1px solid rgba(255,255,255,0.1)", backdropFilter: "blur(12px)" }}>
                    {link.children.map((child, ci) => (
                      <a
                        key={ci}
                        href={child.href}
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                        style={{ ...navDropdownItemStyle, color: "#e5e7eb" }}
                      >
                        {child.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="tf-nav-hamburger" style={{ display: "none", color: "#fff" }}>
          <button
            onClick={(e) => { e.stopPropagation(); setMobileOpen(!mobileOpen); }}
            style={{
              background: "none", border: "none", cursor: "pointer",
              fontSize: "24px", lineHeight: 1, padding: "4px 8px", color: "#fff",
            }}
          >
            {mobileOpen ? "\u2715" : "\u2630"}
          </button>
        </div>
        {mobilePanel(true)}
      </div>
    );
  }

  if (variant === "double") {
    return (
      <div style={{ width: "100%", ...bgStyle }}>
        {/* Top utility bar */}
        <div className="tf-nav-desktop-links" style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "6px 24px", background: "#1e293b", fontSize: "0.75em", color: "#94a3b8",
        }}>
          <span>{topBarText}</span>
          <div style={{ display: "flex", gap: "12px" }}>
            {links.slice(-2).map((link, i) => (
              <a
                key={i}
                href={link.href}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                style={{ color: "#94a3b8", textDecoration: "none", fontSize: "1em" }}
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
        {/* Main nav bar */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "10px 24px", flexWrap: "wrap",
        }}>
          <div>{logoEl}</div>
          <div className="tf-nav-desktop-links" style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            {links.slice(0, -2).map(renderLink)}
          </div>
          {hamburgerBtn}
          {mobilePanel()}
        </div>
      </div>
    );
  }

  if (variant === "floating") {
    return (
      <div style={{ width: "100%", padding: "8px 24px", ...bgStyle }}>
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "12px 24px", background: "#fff", borderRadius: "12px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.06)",
          border: "1px solid #f0f0f0", flexWrap: "wrap",
        }}>
          <div>{logoEl}</div>
          <div className="tf-nav-desktop-links" style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            {links.map(renderLink)}
          </div>
          {hamburgerBtn}
          {mobilePanel()}
        </div>
      </div>
    );
  }

  if (variant === "minimal") {
    return (
      <div style={{
        display: "flex", alignItems: "center", width: "100%",
        justifyContent: "space-between", padding: "8px 0", flexWrap: "wrap", ...bgStyle,
      }}>
        <div>
          {logoType === "image" && logo
            ? <img src={logo} alt="Logo" style={{ height: "28px", objectFit: "contain" }} />
            : <span style={{ fontWeight: 500, fontSize: "1.1em", color: "#333", letterSpacing: "0.02em" }}>{logo || "Logo"}</span>}
        </div>
        <div className="tf-nav-desktop-links" style={{ display: "flex", alignItems: "center" }}>
          {links.map((link, idx) => {
            const hasSub = link.children.length > 0;
            return (
              <React.Fragment key={idx}>
                {idx > 0 && <span style={{ color: "#ccc", fontSize: "0.6em", margin: "0 6px" }}>{"\u00B7"}</span>}
                <div
                  style={{ position: "relative" }}
                  onMouseEnter={() => hasSub && setOpenDropdown(idx)}
                  onMouseLeave={() => hasSub && setOpenDropdown(null)}
                >
                  <a
                    href={link.href}
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                    style={{
                      textDecoration: "none", color: "#555",
                      padding: "6px 8px", fontSize: "0.85em", fontWeight: 400,
                      display: "inline-flex", alignItems: "center", gap: "3px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {link.label}
                    {hasSub && <span style={{ fontSize: "0.65em", opacity: 0.5 }}>&#9660;</span>}
                  </a>
                  {hasSub && openDropdown === idx && (
                    <div style={{ ...navDropdownStyle, borderRadius: "6px", boxShadow: "0 4px 16px rgba(0,0,0,0.08)" }}>
                      {link.children.map((child, ci) => (
                        <a
                          key={ci}
                          href={child.href}
                          onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                          style={{ ...navDropdownItemStyle, color: "#555", fontSize: "0.8em" }}
                        >
                          {child.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </React.Fragment>
            );
          })}
        </div>
        {hamburgerBtn}
        {mobilePanel()}
      </div>
    );
  }

  if (variant === "mega") {
    return (
      <div style={{ width: "100%", position: "relative", ...bgStyle }}>
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          width: "100%", flexWrap: "wrap",
        }}>
          <div>{logoEl}</div>
          <div className="tf-nav-desktop-links" style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            {links.map((link, idx) => {
              const hasSub = link.children.length > 0;
              return (
                <div
                  key={idx}
                  style={{ position: "relative" }}
                  onMouseEnter={() => hasSub && setOpenDropdown(idx)}
                  onMouseLeave={() => hasSub && setOpenDropdown(null)}
                >
                  <a
                    href={link.href}
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                    style={{
                      textDecoration: "none", color: "inherit",
                      padding: "8px 12px", fontSize: "0.9em", fontWeight: 500,
                      display: "inline-flex", alignItems: "center", gap: "4px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {link.label}
                    {hasSub && <span style={{ fontSize: "0.7em" }}>&#9660;</span>}
                  </a>
                </div>
              );
            })}
          </div>
          {hamburgerBtn}
          {mobilePanel()}
        </div>
        {/* Mega dropdown panel */}
        {openDropdown !== null && links[openDropdown]?.children.length > 0 && (
          <div
            onMouseEnter={() => setOpenDropdown(openDropdown)}
            onMouseLeave={() => setOpenDropdown(null)}
            style={{
              position: "absolute", left: 0, right: 0, top: "100%",
              background: "#fff", borderTop: "2px solid #2563eb",
              boxShadow: "0 12px 32px rgba(0,0,0,0.12)", padding: "20px 32px",
              zIndex: 100, display: "grid",
              gridTemplateColumns: `repeat(${Math.min(links[openDropdown].children.length, 4)}, 1fr)`,
              gap: "8px",
            }}
          >
            {links[openDropdown].children.map((child, ci) => (
              <a
                key={ci}
                href={child.href}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                style={{
                  textDecoration: "none", color: "#333", padding: "12px 16px",
                  fontSize: "0.9em", fontWeight: 500, borderRadius: "8px",
                  background: "#f9fafb", border: "1px solid #f0f0f0",
                  display: "block", whiteSpace: "nowrap",
                }}
              >
                {child.label}
              </a>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (variant === "bold") {
    return (
      <div style={{ width: "100%", position: "relative", ...bgStyle }}>
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "20px 32px", width: "100%", flexWrap: "wrap",
        }}>
          <div>
            {logoType === "image" && logo
              ? <img src={logo} alt="Logo" style={{ height: "48px", objectFit: "contain" }} />
              : <span style={{ fontWeight: 800, fontSize: "1.5em", letterSpacing: "-0.02em" }}>{logo || "Logo"}</span>}
          </div>
          <div className="tf-nav-desktop-links" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            {links.map((link, idx) => {
              const hasSub = link.children.length > 0;
              return (
                <div
                  key={idx}
                  style={{ position: "relative" }}
                  onMouseEnter={() => hasSub && setOpenDropdown(idx)}
                  onMouseLeave={() => hasSub && setOpenDropdown(null)}
                >
                  <a
                    href={link.href}
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                    style={{
                      textDecoration: "none", color: "inherit",
                      padding: "10px 16px", fontSize: "0.95em", fontWeight: 700,
                      display: "inline-flex", alignItems: "center", gap: "5px",
                      whiteSpace: "nowrap", textTransform: "uppercase",
                      letterSpacing: "0.04em",
                    }}
                  >
                    {link.label}
                    {hasSub && <span style={{ fontSize: "0.65em" }}>&#9660;</span>}
                  </a>
                  {hasSub && openDropdown === idx && (
                    <div style={{ ...navDropdownStyle, borderRadius: "10px", boxShadow: "0 8px 28px rgba(0,0,0,0.15)" }}>
                      {link.children.map((child, ci) => (
                        <a
                          key={ci}
                          href={child.href}
                          onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                          style={{ ...navDropdownItemStyle, fontWeight: 600, fontSize: "0.9em" }}
                        >
                          {child.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {hamburgerBtn}
          {mobilePanel()}
        </div>
        {/* Gradient accent line */}
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0, height: "4px",
          background: "linear-gradient(90deg, #2563eb, #7c3aed, #ec4899)",
        }} />
      </div>
    );
  }

  // hamburger variant (default fallback)
  return (
    <div style={{ width: "100%", ...bgStyle }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>{logoEl}</div>
        <button
          onClick={(e) => { e.stopPropagation(); setMobileOpen(!mobileOpen); }}
          style={{
            background: "none", border: "none", cursor: "pointer",
            fontSize: "24px", lineHeight: 1, padding: "4px 8px", color: "inherit",
          }}
        >
          {mobileOpen ? "\u2715" : "\u2630"}
        </button>
      </div>
      {mobileOpen && (
        <div style={{ display: "flex", flexDirection: "column", borderTop: "1px solid #e5e7eb", marginTop: "8px", paddingTop: "8px" }}>
          {links.map((link, idx) => (
            <div key={idx}>
              <a
                href={link.href}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                style={{ display: "block", padding: "10px 12px", textDecoration: "none", color: "inherit", fontWeight: 500, fontSize: "0.95em" }}
              >
                {link.label}
              </a>
              {link.children.length > 0 && (
                <div style={{ paddingLeft: "24px" }}>
                  {link.children.map((child, ci) => (
                    <a
                      key={ci}
                      href={child.href}
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                      style={{ display: "block", padding: "6px 12px", textDecoration: "none", color: "#666", fontSize: "0.85em" }}
                    >
                      {child.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const navDropdownStyle: React.CSSProperties = {
  position: "absolute", top: "100%", left: 0,
  background: "#fff", border: "1px solid #e5e7eb", borderRadius: "8px",
  boxShadow: "0 8px 24px rgba(0,0,0,0.12)", padding: "4px 0",
  minWidth: "160px", zIndex: 100,
};

const navDropdownItemStyle: React.CSSProperties = {
  display: "block", padding: "8px 16px", fontSize: "0.85em",
  color: "#333", textDecoration: "none", whiteSpace: "nowrap",
};

const styles: Record<string, React.CSSProperties> = {
  nodeLabel: {
    position: "absolute", top: "-18px", left: "0",
    background: "#2563eb", color: "#fff",
    fontSize: "10px", fontWeight: 600,
    padding: "1px 6px", borderRadius: "3px 3px 0 0",
    pointerEvents: "none", zIndex: 10,
  },
  dropHint: {
    display: "flex", alignItems: "center", justifyContent: "center",
    color: "#2563eb", fontSize: "12px", fontStyle: "italic",
    padding: "8px", opacity: 0.7,
  },
  resizeHandle: {
    position: "absolute",
    width: "8px", height: "8px",
    background: "#fff",
    border: "2px solid #2563eb",
    borderRadius: "2px",
    zIndex: 20,
    boxSizing: "border-box",
  },
  sizeTooltip: {
    position: "absolute", bottom: -22, right: 0,
    background: "#1e1e2e", color: "#fff",
    fontSize: "10px", fontWeight: 600,
    padding: "2px 8px", borderRadius: "3px",
    whiteSpace: "nowrap", zIndex: 30,
    pointerEvents: "none",
  },
  dropLineBefore: {
    position: "absolute",
    top: -22, left: 0, right: 0,
    height: "40px",
    zIndex: 25,
    pointerEvents: "none",
    display: "flex",
    alignItems: "center",
  },
  dropLineAfter: {
    position: "absolute",
    bottom: -22, left: 0, right: 0,
    height: "40px",
    zIndex: 25,
    pointerEvents: "none",
    display: "flex",
    alignItems: "center",
  },
  dropLineLeft: {
    position: "absolute",
    left: -56, top: 0, bottom: 0,
    width: "52px",
    zIndex: 25,
    pointerEvents: "none",
    display: "flex",
    alignItems: "center",
  },
  dropLineRight: {
    position: "absolute",
    right: -56, top: 0, bottom: 0,
    width: "52px",
    zIndex: 25,
    pointerEvents: "none",
    display: "flex",
    alignItems: "center",
  },
};
