import React, { useState } from "react";
import type { SchemaNode, NodeType } from "@tempflow/shared";
import { WidgetPalette } from "./WidgetPalette";
import { LayerTree } from "./LayerTree";

type Tab = "widgets" | "layers";

interface LayerPanelProps {
  nodes: SchemaNode[];
  selectedNodeId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onReorder: (id: string, direction: -1 | 1) => void;
  onInsertChild: (parentId: string, type: NodeType, index?: number) => void;
  onDragStart: (type: NodeType) => void;
  onDragEnd: () => void;
}

export function LayerPanel({
  nodes,
  selectedNodeId,
  onSelect,
  onDelete,
  onDuplicate,
  onReorder,
  onInsertChild,
  onDragStart,
  onDragEnd,
}: LayerPanelProps) {
  const [tab, setTab] = useState<Tab>("layers");

  return (
    <aside style={styles.panel}>
      <div style={styles.tabs}>
        <button
          onClick={() => setTab("widgets")}
          style={{ ...styles.tab, ...(tab === "widgets" ? styles.tabActive : {}) }}
        >
          Widgets
        </button>
        <button
          onClick={() => setTab("layers")}
          style={{ ...styles.tab, ...(tab === "layers" ? styles.tabActive : {}) }}
        >
          Layers
        </button>
      </div>
      <div style={styles.content}>
        {tab === "widgets" ? (
          <WidgetPalette onDragStart={onDragStart} onDragEnd={onDragEnd} />
        ) : (
          <LayerTree
            nodes={nodes}
            selectedNodeId={selectedNodeId}
            onSelect={onSelect}
            onDelete={onDelete}
            onDuplicate={onDuplicate}
            onReorder={onReorder}
            onInsertChild={onInsertChild}
          />
        )}
      </div>
    </aside>
  );
}

const styles: Record<string, React.CSSProperties> = {
  panel: {
    width: "240px", background: "#fafafa", borderRight: "1px solid #e5e5e5",
    display: "flex", flexDirection: "column", overflow: "hidden", flexShrink: 0,
  },
  tabs: {
    display: "flex", borderBottom: "1px solid #e5e5e5",
  },
  tab: {
    flex: 1, padding: "8px 12px",
    background: "none", border: "none", borderBottom: "2px solid transparent",
    fontSize: "11px", fontWeight: 700, textTransform: "uppercase",
    letterSpacing: "0.05em", color: "#999", cursor: "pointer",
  },
  tabActive: {
    color: "#2563eb", borderBottomColor: "#2563eb",
  },
  content: {
    flex: 1, overflow: "auto",
  },
};
