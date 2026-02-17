import React, { useState } from "react";
import type { SchemaNode, NodeType } from "@tempflow/shared";
import { WIDGET_REGISTRY } from "@tempflow/shared";

interface LayerTreeProps {
  nodes: SchemaNode[];
  depth?: number;
  selectedNodeId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onReorder: (id: string, direction: -1 | 1) => void;
  onInsertChild: (parentId: string, type: NodeType, index?: number) => void;
}

export function LayerTree({
  nodes,
  depth = 0,
  selectedNodeId,
  onSelect,
  onDelete,
  onDuplicate,
  onReorder,
  onInsertChild,
}: LayerTreeProps) {
  return (
    <>
      {nodes.map((node, index) => (
        <LayerItem
          key={node.id}
          node={node}
          index={index}
          siblingCount={nodes.length}
          depth={depth}
          selectedNodeId={selectedNodeId}
          onSelect={onSelect}
          onDelete={onDelete}
          onDuplicate={onDuplicate}
          onReorder={onReorder}
          onInsertChild={onInsertChild}
        />
      ))}
    </>
  );
}

function LayerItem({
  node,
  index,
  siblingCount,
  depth,
  selectedNodeId,
  onSelect,
  onDelete,
  onDuplicate,
  onReorder,
  onInsertChild,
}: {
  node: SchemaNode;
  index: number;
  siblingCount: number;
  depth: number;
  selectedNodeId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onReorder: (id: string, direction: -1 | 1) => void;
  onInsertChild: (parentId: string, type: NodeType, index?: number) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const isSelected = node.id === selectedNodeId;
  const isContainer = WIDGET_REGISTRY[node.type]?.isContainer ?? false;

  return (
    <div>
      <div
        style={{
          ...styles.row,
          paddingLeft: `${8 + depth * 16}px`,
          ...(isSelected ? styles.rowActive : {}),
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => { setHovered(false); setAddMenuOpen(false); }}
      >
        <button
          onClick={() => onSelect(node.id)}
          style={styles.labelBtn}
        >
          <span style={styles.nodeType}>{node.type}</span>
          <span style={styles.nodeLabel}>{getNodeLabel(node)}</span>
        </button>
        {hovered && (
          <div style={styles.actions}>
            {index > 0 && (
              <button
                onClick={(e) => { e.stopPropagation(); onReorder(node.id, -1); }}
                style={styles.actionBtn}
                title="Move up"
              >
                &#9650;
              </button>
            )}
            {index < siblingCount - 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); onReorder(node.id, 1); }}
                style={styles.actionBtn}
                title="Move down"
              >
                &#9660;
              </button>
            )}
            <button
              onClick={(e) => { e.stopPropagation(); onDuplicate(node.id); }}
              style={styles.actionBtn}
              title="Duplicate"
            >
              &#8314;
            </button>
            {isContainer && (
              <div style={{ position: "relative" }}>
                <button
                  onClick={(e) => { e.stopPropagation(); setAddMenuOpen(!addMenuOpen); }}
                  style={{ ...styles.actionBtn, color: "#16a34a" }}
                  title="Add child"
                >
                  +
                </button>
                {addMenuOpen && (
                  <AddChildMenu
                    onSelect={(type) => {
                      onInsertChild(node.id, type);
                      setAddMenuOpen(false);
                    }}
                  />
                )}
              </div>
            )}
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(node.id); }}
              style={{ ...styles.actionBtn, color: "#dc2626" }}
              title="Delete"
            >
              &#10005;
            </button>
          </div>
        )}
      </div>
      {node.children.length > 0 && (
        <LayerTree
          nodes={node.children}
          depth={depth + 1}
          selectedNodeId={selectedNodeId}
          onSelect={onSelect}
          onDelete={onDelete}
          onDuplicate={onDuplicate}
          onReorder={onReorder}
          onInsertChild={onInsertChild}
        />
      )}
    </div>
  );
}

const ALL_TYPES: NodeType[] = [
  "Section", "Container", "Column", "Row", "Grid", "Navbar",
  "Heading", "Text", "Image", "Button", "Video", "List", "Quote", "Icon", "Badge",
  "Testimonial", "PricingCard", "Alert", "Avatar", "Counter", "ImageSlider",
  "Calendar", "Countdown", "ProgressBar", "Rating", "Table", "Accordion", "Tabs", "Carousel",
  "Spacer", "Divider", "HTML", "SocialLinks", "Map",
  "ContactForm", "SearchBar", "NewsletterSignup", "ProductCard", "PriceList",
  "FAQ", "Timeline", "TeamMemberCard", "BlogPostCard", "Marquee",
  "NotificationBar", "PopupModal", "Tooltip", "IframeEmbed", "CodeBlock", "CookieConsent",
];

function AddChildMenu({ onSelect }: { onSelect: (type: NodeType) => void }) {
  return (
    <div style={styles.addMenu}>
      {ALL_TYPES.map((type) => (
        <button
          key={type}
          onClick={(e) => { e.stopPropagation(); onSelect(type); }}
          style={styles.addMenuItem}
        >
          {WIDGET_REGISTRY[type].label}
        </button>
      ))}
    </div>
  );
}

function getNodeLabel(node: SchemaNode): string {
  const props = node.props as Record<string, unknown>;
  if (props.text && typeof props.text === "string") {
    return props.text.slice(0, 24) + (props.text.length > 24 ? "..." : "");
  }
  if (props.src) return "image";
  return "";
}

const styles: Record<string, React.CSSProperties> = {
  row: {
    display: "flex", alignItems: "center",
    padding: "3px 8px", minHeight: "28px",
    transition: "background 0.1s",
  },
  rowActive: { background: "#dbeafe" },
  labelBtn: {
    display: "flex", alignItems: "center", gap: "6px",
    background: "none", border: "none", padding: 0,
    fontSize: "12px", cursor: "pointer", textAlign: "left",
    flex: 1, overflow: "hidden",
  },
  nodeType: {
    color: "#2563eb", fontWeight: 600, fontSize: "11px", flexShrink: 0,
  },
  nodeLabel: {
    color: "#666", fontSize: "11px", overflow: "hidden",
    textOverflow: "ellipsis", whiteSpace: "nowrap",
  },
  actions: {
    display: "flex", gap: "2px", flexShrink: 0,
  },
  actionBtn: {
    background: "none", border: "none", padding: "1px 4px",
    fontSize: "10px", cursor: "pointer", color: "#888",
    lineHeight: 1, borderRadius: "3px",
  },
  addMenu: {
    position: "absolute", top: "100%", right: 0, zIndex: 100,
    background: "#fff", border: "1px solid #ddd", borderRadius: "6px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)", padding: "4px 0",
    minWidth: "120px",
  },
  addMenuItem: {
    display: "block", width: "100%", padding: "5px 12px",
    background: "none", border: "none", fontSize: "12px",
    textAlign: "left", cursor: "pointer",
  },
};
