import React, { useState } from "react";
import type { AIGeneratedKit, SchemaNode } from "@tempflow/shared";

interface Props {
  kit: AIGeneratedKit;
}

export function GenerationPreview({ kit }: Props) {
  const [activePage, setActivePage] = useState(0);

  const page = kit.pages[activePage];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>{kit.kitName}</h3>
        <div style={styles.pageTabs}>
          {kit.pages.map((p, i) => (
            <button
              key={p.slug}
              onClick={() => setActivePage(i)}
              style={{
                ...styles.tab,
                ...(i === activePage ? styles.tabActive : {}),
              }}
            >
              {p.title}
            </button>
          ))}
        </div>
      </div>

      <div style={styles.preview}>
        {page && renderTree(page.tree, kit.globalStyles.colors)}
      </div>

      <div style={styles.meta}>
        <span>
          {kit.pages.length} page(s) &middot;{" "}
          {kit.blockTemplates?.length ?? 0} block template(s)
        </span>
      </div>
    </div>
  );
}

function renderTree(
  nodes: SchemaNode[],
  colors: Record<string, string>,
): React.ReactNode {
  return nodes.map((node) => (
    <div key={node.id} style={nodeToStyle(node, colors)}>
      {renderContent(node)}
      {node.children.length > 0 && renderTree(node.children, colors)}
    </div>
  ));
}

function nodeToStyle(
  node: SchemaNode,
  colors: Record<string, string>,
): React.CSSProperties {
  const s: React.CSSProperties = { ...baseStyles[node.type] };

  // Apply node styles (convert string values)
  if (node.style) {
    const ns = node.style as Record<string, unknown>;
    for (const [key, val] of Object.entries(ns)) {
      if (key === "overrides" || typeof val !== "string") continue;
      (s as Record<string, unknown>)[key] = val;
    }
  }

  // Resolve color tokens
  if (s.backgroundColor && typeof s.backgroundColor === "string") {
    const resolved = colors[s.backgroundColor];
    if (resolved) s.backgroundColor = resolved;
  }
  if (s.color && typeof s.color === "string") {
    const resolved = colors[s.color];
    if (resolved) s.color = resolved;
  }

  return s;
}

function renderContent(node: SchemaNode): React.ReactNode {
  const props = node.props as Record<string, unknown>;
  switch (node.type) {
    case "Heading": {
      const Tag = (props.level as string) ?? "h2";
      return React.createElement(Tag, { style: { margin: 0 } }, String(props.text ?? ""));
    }
    case "Text":
      return <p style={{ margin: 0 }}>{String(props.text ?? "")}</p>;
    case "Image":
      return (
        <img
          src={String(props.src ?? "")}
          alt={String(props.alt ?? "")}
          style={{ maxWidth: "100%", borderRadius: "4px" }}
        />
      );
    case "Button":
      return (
        <span
          style={{
            display: "inline-block",
            padding: "10px 24px",
            background: "#2563eb",
            color: "#fff",
            borderRadius: "6px",
            fontWeight: 600,
            fontSize: "14px",
          }}
        >
          {String(props.text ?? "Button")}
        </span>
      );
    case "Spacer":
      return null;
    case "Divider":
      return <hr style={{ border: "none", borderTop: "1px solid #e5e5e5", width: "100%" }} />;
    default:
      return null;
  }
}

const baseStyles: Record<string, React.CSSProperties> = {
  Section: {
    padding: "40px 20px",
    display: "flex",
    flexDirection: "column",
    width: "100%",
  },
  Column: {
    display: "flex",
    flexDirection: "column",
    flex: 1,
    gap: "12px",
  },
  Container: {
    maxWidth: "1200px",
    margin: "0 auto",
    width: "100%",
  },
  Heading: {},
  Text: {},
  Image: {},
  Button: {},
  Spacer: { height: "30px" },
  Divider: { width: "100%" },
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
  },
  header: {
    padding: "12px 16px",
    borderBottom: "1px solid #e5e5e5",
  },
  title: { fontSize: "16px", fontWeight: 600, marginBottom: "8px" },
  pageTabs: { display: "flex", gap: "6px", flexWrap: "wrap" },
  tab: {
    padding: "4px 14px",
    border: "1px solid #ddd",
    borderRadius: "16px",
    background: "#fff",
    fontSize: "13px",
    cursor: "pointer",
  },
  tabActive: {
    background: "#2563eb",
    color: "#fff",
    borderColor: "#2563eb",
  },
  preview: {
    flex: 1,
    overflow: "auto",
    padding: "16px",
    background: "#fff",
  },
  meta: {
    padding: "8px 16px",
    borderTop: "1px solid #e5e5e5",
    fontSize: "12px",
    color: "#888",
  },
};
