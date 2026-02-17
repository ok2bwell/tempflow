import React from "react";
import type { SchemaNode } from "@tempflow/shared";
import { findNode } from "@tempflow/shared";
import { PropsEditor } from "./PropsEditor";
import { StyleEditor } from "./StyleEditor";
import type { PageResponse } from "../../../api/sites.api";

interface InspectorPanelProps {
  nodes: SchemaNode[];
  headerNodes: SchemaNode[];
  footerNodes: SchemaNode[];
  selectedNodeId: string | null;
  onUpdateProps: (nodeId: string, props: Record<string, unknown>) => void;
  onUpdateStyle: (nodeId: string, style: Record<string, string>) => void;
  onDeleteNode: (nodeId: string) => void;
  onDuplicateNode: (nodeId: string) => void;
  siteId: string;
  sitePages: PageResponse[];
}

export function InspectorPanel({
  nodes,
  headerNodes,
  footerNodes,
  selectedNodeId,
  onUpdateProps,
  onUpdateStyle,
  onDeleteNode,
  onDuplicateNode,
  siteId,
  sitePages,
}: InspectorPanelProps) {
  if (!selectedNodeId) {
    return (
      <aside style={styles.panel}>
        <div style={styles.header}>Inspector</div>
        <p style={styles.empty}>Click a node to inspect and edit it</p>
      </aside>
    );
  }

  const node = findNode(headerNodes, selectedNodeId)
    ?? findNode(nodes, selectedNodeId)
    ?? findNode(footerNodes, selectedNodeId);
  if (!node) {
    return (
      <aside style={styles.panel}>
        <div style={styles.header}>Inspector</div>
        <p style={styles.empty}>Node not found</p>
      </aside>
    );
  }

  return (
    <aside style={styles.panel}>
      <div style={styles.header}>Inspector</div>
      <div style={styles.content}>
        {/* Type & ID */}
        <div style={styles.section}>
          <div style={styles.row}>
            <span style={styles.label}>Type</span>
            <span style={styles.value}>{node.type}</span>
          </div>
          <div style={styles.row}>
            <span style={styles.label}>ID</span>
            <span style={{ ...styles.value, fontSize: "10px", wordBreak: "break-all" }}>
              {node.id}
            </span>
          </div>
        </div>

        {/* Editable Props */}
        <PropsEditor node={node} onUpdateProps={onUpdateProps} siteId={siteId} sitePages={sitePages} />

        {/* Editable Styles */}
        <StyleEditor node={node} onUpdateStyle={onUpdateStyle} />

        {/* Actions */}
        <div style={styles.actions}>
          <button
            onClick={() => onDuplicateNode(node.id)}
            style={styles.actionBtn}
          >
            Duplicate
          </button>
          <button
            onClick={() => onDeleteNode(node.id)}
            style={styles.deleteBtn}
          >
            Delete
          </button>
        </div>
      </div>
    </aside>
  );
}

const styles: Record<string, React.CSSProperties> = {
  panel: {
    width: "280px", background: "#fafafa", borderLeft: "1px solid #e5e5e5",
    display: "flex", flexDirection: "column", overflow: "hidden", flexShrink: 0,
  },
  header: {
    padding: "10px 12px", borderBottom: "1px solid #e5e5e5",
    fontSize: "12px", fontWeight: 700, textTransform: "uppercase",
    letterSpacing: "0.06em", color: "#666",
  },
  content: { flex: 1, overflow: "auto" },
  empty: { padding: "20px 12px", fontSize: "13px", color: "#999" },
  section: {
    padding: "10px 12px", borderBottom: "1px solid #eee",
    display: "flex", flexDirection: "column", gap: "4px",
  },
  row: {
    display: "flex", justifyContent: "space-between", alignItems: "flex-start",
    gap: "8px",
  },
  label: {
    fontSize: "11px", fontWeight: 600, color: "#888", flexShrink: 0,
  },
  value: { fontSize: "12px", color: "#333", textAlign: "right" },
  actions: {
    padding: "12px", display: "flex", gap: "8px",
    borderTop: "1px solid #eee",
  },
  actionBtn: {
    flex: 1, padding: "6px 12px",
    background: "#f0f0f0", border: "1px solid #ddd", borderRadius: "4px",
    fontSize: "12px", fontWeight: 600, cursor: "pointer",
  },
  deleteBtn: {
    flex: 1, padding: "6px 12px",
    background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: "4px",
    fontSize: "12px", fontWeight: 600, color: "#dc2626", cursor: "pointer",
  },
};
