import React, { useState } from "react";
import type { SchemaNode, NodeType } from "@tempflow/shared";
import { NodeRenderer } from "./NodeRenderer";
import { DropPreviewPlaceholder } from "./DropPreviewPlaceholder";

type Breakpoint = "desktop" | "tablet" | "mobile";

const BREAKPOINT_WIDTHS: Record<Breakpoint, string> = {
  desktop: "100%",
  tablet: "768px",
  mobile: "375px",
};

interface CanvasProps {
  nodes: SchemaNode[];
  headerNodes: SchemaNode[];
  footerNodes: SchemaNode[];
  breakpoint: Breakpoint;
  selectedNodeId: string | null;
  editingNodeId: string | null;
  onSelect: (id: string | null) => void;
  onStartInlineEdit: (id: string) => void;
  onFinishInlineEdit: (nodeId: string, newText: string) => void;
  onCancelInlineEdit: () => void;
  onInsertChild: (parentId: string, type: NodeType, index: number) => void;
  onInsertBeside: (siblingId: string, type: NodeType, position: "before" | "after") => void;
  onWrapInRow: (targetNodeId: string, type: NodeType, position: "left" | "right") => void;
  onAddRootNode: (type: NodeType, index?: number) => void;
  onAddHeaderNode: (type: NodeType, index?: number) => void;
  onAddFooterNode: (type: NodeType, index?: number) => void;
  onUpdateStyle: (nodeId: string, style: Record<string, string>) => void;
  draggedWidgetType: NodeType | null;
}

export function Canvas({
  nodes,
  headerNodes,
  footerNodes,
  breakpoint,
  selectedNodeId,
  editingNodeId,
  onSelect,
  onStartInlineEdit,
  onFinishInlineEdit,
  onCancelInlineEdit,
  onInsertChild,
  onInsertBeside,
  onWrapInRow,
  onAddRootNode,
  onAddHeaderNode,
  onAddFooterNode,
  onUpdateStyle,
  draggedWidgetType,
}: CanvasProps) {
  const handleCanvasClick = () => onSelect(null);

  const handleDragOver = (e: React.DragEvent) => {
    if (!e.dataTransfer.types.includes("application/tempflow-widget")) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const widgetType = e.dataTransfer.getData("application/tempflow-widget") as NodeType;
    if (!widgetType) return;
    onAddRootNode(widgetType);
  };

  const renderNodeList = (
    nodeList: SchemaNode[],
    onAdd: (type: NodeType, index?: number) => void,
  ) => (
    <>
      <GapDropZone index={0} onAddRootNode={onAdd} draggedWidgetType={draggedWidgetType} />
      {nodeList.map((node, i) => (
        <React.Fragment key={node.id}>
          <NodeRenderer
            node={node}
            breakpoint={breakpoint}
            selectedId={selectedNodeId}
            editingNodeId={editingNodeId}
            onSelect={(id) => onSelect(id)}
            onStartInlineEdit={onStartInlineEdit}
            onFinishInlineEdit={onFinishInlineEdit}
            onCancelInlineEdit={onCancelInlineEdit}
            onInsertChild={onInsertChild}
            onInsertBeside={onInsertBeside}
            onWrapInRow={onWrapInRow}
            onUpdateStyle={onUpdateStyle}
            draggedWidgetType={draggedWidgetType}
          />
          <GapDropZone index={i + 1} onAddRootNode={onAdd} draggedWidgetType={draggedWidgetType} />
        </React.Fragment>
      ))}
    </>
  );

  return (
    <main
      style={styles.canvasWrap}
      onClick={handleCanvasClick}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div
        style={{
          ...styles.canvasFrame,
          maxWidth: BREAKPOINT_WIDTHS[breakpoint],
        }}
      >
        {/* ── Site Header Zone ── */}
        <ZoneWrapper
          label="Site Header"
          subtitle="Shared across all pages"
          color="#2563eb"
          isEmpty={headerNodes.length === 0}
          emptyText="Drag a Navbar or widget here for the site header"
          onAdd={onAddHeaderNode}
          draggedWidgetType={draggedWidgetType}
        >
          {headerNodes.length > 0 && renderNodeList(headerNodes, onAddHeaderNode)}
        </ZoneWrapper>

        {/* ── Page Content Zone ── */}
        <div style={styles.pageZone}>
          {nodes.length === 0 ? (
            <div style={styles.empty}>
              Drag a widget here or use the Widgets panel to get started.
            </div>
          ) : (
            renderNodeList(nodes, onAddRootNode)
          )}
        </div>

        {/* ── Site Footer Zone ── */}
        <ZoneWrapper
          label="Site Footer"
          subtitle="Shared across all pages"
          color="#7c3aed"
          isEmpty={footerNodes.length === 0}
          emptyText="Drag widgets here for the site footer"
          onAdd={onAddFooterNode}
          draggedWidgetType={draggedWidgetType}
        >
          {footerNodes.length > 0 && renderNodeList(footerNodes, onAddFooterNode)}
        </ZoneWrapper>
      </div>
    </main>
  );
}

/* ── Zone wrapper: site header / footer sections ── */

function ZoneWrapper({
  label,
  subtitle,
  color,
  isEmpty,
  emptyText,
  onAdd,
  draggedWidgetType,
  children,
}: {
  label: string;
  subtitle: string;
  color: string;
  isEmpty: boolean;
  emptyText: string;
  onAdd: (type: NodeType, index?: number) => void;
  draggedWidgetType: NodeType | null;
  children: React.ReactNode;
}) {
  const [dropActive, setDropActive] = useState(false);

  return (
    <div
      style={{
        ...styles.zoneWrap,
        borderLeft: `3px solid ${color}`,
        background: dropActive ? `${color}15` : isEmpty ? "#fafbff" : "transparent",
        outline: dropActive ? `2px dashed ${color}` : "none",
        outlineOffset: "-2px",
      }}
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes("application/tempflow-widget")) return;
        e.preventDefault();
        e.stopPropagation();
        e.dataTransfer.dropEffect = "copy";
        setDropActive(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node)) return;
        setDropActive(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setDropActive(false);
        const widgetType = e.dataTransfer.getData("application/tempflow-widget") as NodeType;
        if (widgetType) onAdd(widgetType);
      }}
    >
      <div style={{ ...styles.zoneLabel, color }}>
        <span style={styles.zoneLabelText}>{label}</span>
        <span style={styles.zoneSubtitle}>{subtitle}</span>
      </div>
      {isEmpty ? (
        dropActive && draggedWidgetType ? (
          <div style={{ padding: "12px" }}>
            <DropPreviewPlaceholder
              widgetType={draggedWidgetType}
              orientation="horizontal"
              actionLabel={`Add to ${label.toLowerCase()}`}
            />
          </div>
        ) : (
          <div style={{ ...styles.zoneEmpty, borderColor: color }}>
            {emptyText}
          </div>
        )
      ) : (
        children
      )}
    </div>
  );
}

/* ── Gap drop zone: thin hitbox between root-level nodes ── */

function GapDropZone({ index, onAddRootNode, draggedWidgetType }: {
  index: number;
  onAddRootNode: (type: NodeType, index?: number) => void;
  draggedWidgetType: NodeType | null;
}) {
  const [active, setActive] = useState(false);
  const isDragging = draggedWidgetType !== null;

  return (
    <div
      style={{
        position: "relative",
        height: active ? "48px" : isDragging ? "20px" : "8px",
        marginTop: active ? "-24px" : isDragging ? "-10px" : "-4px",
        marginBottom: active ? "-24px" : isDragging ? "-10px" : "-4px",
        zIndex: 15,
        transition: "height 0.15s, margin 0.15s",
      }}
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes("application/tempflow-widget")) return;
        e.preventDefault();
        e.stopPropagation();
        e.dataTransfer.dropEffect = "copy";
        setActive(true);
      }}
      onDragLeave={() => setActive(false)}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setActive(false);
        const widgetType = e.dataTransfer.getData("application/tempflow-widget") as NodeType;
        if (widgetType) onAddRootNode(widgetType, index);
      }}
    >
      {active && draggedWidgetType ? (
        <div style={styles.gapPreview}>
          <DropPreviewPlaceholder
            widgetType={draggedWidgetType}
            orientation="horizontal"
            actionLabel="Insert here"
          />
        </div>
      ) : active ? (
        <div style={styles.gapLine} />
      ) : isDragging ? (
        <div style={styles.gapHint} />
      ) : null}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  canvasWrap: {
    flex: 1, overflow: "auto", background: "#e0e0e0",
    display: "flex", justifyContent: "center", alignItems: "flex-start",
    padding: "24px",
  },
  canvasFrame: {
    width: "100%", background: "#fff", borderRadius: "4px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.1)",
    transition: "max-width 0.3s ease",
    overflow: "visible", minHeight: "200px",
  },
  pageZone: {
    minHeight: "100px",
  },
  empty: {
    padding: "60px 40px", textAlign: "center", color: "#999",
    fontSize: "14px",
  },
  zoneWrap: {
    position: "relative",
    transition: "background 0.2s",
  },
  zoneLabel: {
    display: "flex", alignItems: "center", gap: "8px",
    padding: "6px 12px",
    background: "#f8f9fc",
    borderBottom: "1px solid #eee",
  },
  zoneLabelText: {
    fontSize: "10px", fontWeight: 700, textTransform: "uppercase" as const,
    letterSpacing: "0.06em",
  },
  zoneSubtitle: {
    fontSize: "10px", color: "#999", fontWeight: 400,
  },
  zoneEmpty: {
    padding: "20px 16px",
    textAlign: "center",
    color: "#999",
    fontSize: "12px",
    border: "1px dashed #ddd",
    borderRadius: "4px",
    margin: "8px 12px",
  },
  gapPreview: {
    position: "absolute",
    top: "50%", left: "8px", right: "8px",
    transform: "translateY(-50%)",
    pointerEvents: "none",
    zIndex: 16,
  },
  gapLine: {
    position: "absolute",
    top: "50%", left: "8px", right: "8px",
    height: "4px",
    marginTop: "-2px",
    background: "#2563eb",
    borderRadius: "2px",
    boxShadow: "0 0 8px rgba(37,99,235,0.5)",
    pointerEvents: "none",
  },
  gapHint: {
    position: "absolute",
    top: "50%", left: "16px", right: "16px",
    height: "2px",
    marginTop: "-1px",
    background: "#cbd5e1",
    borderRadius: "1px",
    pointerEvents: "none",
  },
};
