import React from "react";

/**
 * Lightweight renderer that renders SchemaNode[] as a miniature website preview.
 * Used in template gallery cards. Renders at full width (1200px) and is scaled
 * down by the parent container using CSS transform.
 */

interface SNode {
  id: string;
  type: string;
  props: Record<string, unknown>;
  style: Record<string, unknown>;
  children: SNode[];
}

interface MiniPreviewProps {
  nodes: unknown[];
}

export function MiniPreview({ nodes }: MiniPreviewProps) {
  const typedNodes = nodes as SNode[];
  return (
    <>
      {typedNodes.map((node) => (
        <MiniNode key={node.id} node={node} />
      ))}
    </>
  );
}

/* ── helpers ──────────────────────────────────────────────── */

function toCSS(style: Record<string, unknown> | undefined): React.CSSProperties {
  if (!style) return {};
  const css: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(style)) {
    if (k === "overrides" || typeof v !== "string") continue;
    css[k] = v;
  }
  return css as React.CSSProperties;
}

/* ── node renderer ───────────────────────────────────────── */

function MiniNode({ node }: { node: SNode }) {
  const style = toCSS(node.style);
  const p = node.props ?? {};

  switch (node.type) {
    /* ── layout ─────────────────────────────────────────── */
    case "Section":
    case "Column":
    case "Container":
    case "Row":
    case "Grid":
      return (
        <div style={style}>
          {(node.children ?? []).map((c) => (
            <MiniNode key={c.id} node={c} />
          ))}
        </div>
      );

    case "Navbar": {
      const logo = p.logo as string | undefined;
      const links = ((p.links as string) ?? "").split("\n").filter(Boolean);
      return (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "12px 48px",
            ...style,
          }}
        >
          <strong style={{ fontSize: "18px" }}>{logo ?? ""}</strong>
          <div style={{ display: "flex", gap: "24px" }}>
            {links.map((l, i) => {
              const [label] = l.split("|");
              return (
                <span key={i} style={{ fontSize: "14px", opacity: 0.85 }}>
                  {label}
                </span>
              );
            })}
          </div>
        </div>
      );
    }

    /* ── text ───────────────────────────────────────────── */
    case "Heading": {
      const tag = (p.level as string) ?? "h2";
      return React.createElement(
        tag,
        { style: { margin: 0, ...style } },
        p.text as string,
      );
    }

    case "Text":
      return (
        <p style={{ margin: 0, whiteSpace: "pre-wrap", ...style }}>
          {p.text as string}
        </p>
      );

    case "Quote":
      return (
        <blockquote
          style={{
            margin: 0,
            borderLeft: "4px solid currentColor",
            paddingLeft: "16px",
            fontStyle: "italic",
            ...style,
          }}
        >
          <p style={{ margin: 0 }}>{p.text as string}</p>
          {p.citation && (
            <footer style={{ marginTop: "8px", fontSize: "14px", opacity: 0.7 }}>
              — {p.citation as string}
            </footer>
          )}
        </blockquote>
      );

    /* ── media ──────────────────────────────────────────── */
    case "Image":
      return (
        <img
          src={p.src as string}
          alt={(p.alt as string) ?? ""}
          style={{ display: "block", maxWidth: "100%", ...style }}
        />
      );

    case "Video":
      return (
        <div
          style={{
            background: "#000",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            aspectRatio: "16/9",
            color: "#fff",
            fontSize: "32px",
            ...style,
          }}
        >
          ▶
        </div>
      );

    /* ── actions ────────────────────────────────────────── */
    case "Button":
      return (
        <span
          style={{
            display: "inline-block",
            textDecoration: "none",
            cursor: "default",
            ...style,
          }}
        >
          {p.text as string}
        </span>
      );

    /* ── data display ──────────────────────────────────── */
    case "Counter":
      return (
        <div style={{ textAlign: "center", ...style }}>
          <div style={{ fontSize: style.fontSize ?? "48px", fontWeight: 700 }}>
            {p.value as string}
          </div>
          {p.label && (
            <div style={{ fontSize: "14px", opacity: 0.8, marginTop: "4px" }}>
              {p.label as string}
            </div>
          )}
        </div>
      );

    case "Badge":
      return (
        <span
          style={{
            display: "inline-block",
            padding: "4px 12px",
            borderRadius: "999px",
            fontSize: "13px",
            fontWeight: 600,
            ...style,
          }}
        >
          {p.text as string}
        </span>
      );

    case "Icon":
      return <span style={{ fontSize: "24px", ...style }}>{p.emoji as string}</span>;

    case "Rating": {
      const val = Number(p.value ?? 5);
      const max = Number(p.max ?? 5);
      return (
        <div style={style}>
          {Array.from({ length: max }, (_, i) => (
            <span key={i} style={{ color: i < val ? "#f59e0b" : "#ddd", fontSize: "20px" }}>
              ★
            </span>
          ))}
        </div>
      );
    }

    case "ProgressBar": {
      const pct = Number(p.value ?? 75);
      return (
        <div style={style}>
          {p.label && (
            <div style={{ fontSize: "13px", marginBottom: "4px" }}>
              {p.label as string}
            </div>
          )}
          <div
            style={{
              height: "8px",
              background: "#e5e5e5",
              borderRadius: "4px",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${pct}%`,
                background: style.color ?? "#2563eb",
                borderRadius: "4px",
              }}
            />
          </div>
        </div>
      );
    }

    /* ── testimonial ───────────────────────────────────── */
    case "Testimonial":
      return (
        <div style={{ ...style }}>
          {p.avatar && (
            <img
              src={p.avatar as string}
              alt=""
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                marginBottom: "8px",
              }}
            />
          )}
          <p style={{ fontStyle: "italic", margin: "0 0 8px" }}>
            &ldquo;{p.quote as string}&rdquo;
          </p>
          <strong>{p.name as string}</strong>
          {p.role && (
            <span style={{ opacity: 0.7 }}> — {p.role as string}</span>
          )}
        </div>
      );

    /* ── pricing card ──────────────────────────────────── */
    case "PricingCard": {
      const features = ((p.features as string) ?? "")
        .split("\n")
        .filter(Boolean);
      return (
        <div style={{ textAlign: "center", ...style }}>
          <div style={{ fontSize: "22px", fontWeight: 600 }}>
            {p.title as string}
          </div>
          <div
            style={{ fontSize: "40px", fontWeight: 700, margin: "8px 0" }}
          >
            {p.price as string}
          </div>
          {p.period && (
            <div style={{ fontSize: "14px", opacity: 0.6 }}>
              {p.period as string}
            </div>
          )}
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: "16px 0",
              textAlign: "left",
            }}
          >
            {features.map((f, i) => (
              <li key={i} style={{ padding: "4px 0", fontSize: "14px" }}>
                ✓ {f}
              </li>
            ))}
          </ul>
          {p.ctaText && (
            <span
              style={{
                display: "inline-block",
                padding: "10px 24px",
                background: style.color ?? "#2563eb",
                color: "#fff",
                borderRadius: "6px",
                fontWeight: 600,
              }}
            >
              {p.ctaText as string}
            </span>
          )}
        </div>
      );
    }

    /* ── accordion ─────────────────────────────────────── */
    case "Accordion": {
      const items = ((p.items as string) ?? "")
        .split("\n")
        .filter(Boolean)
        .map((line) => {
          const [title, ...rest] = line.split("|");
          return { title, content: rest.join("|") };
        });
      return (
        <div style={style}>
          {items.map((item, i) => (
            <div
              key={i}
              style={{
                borderBottom: "1px solid rgba(0,0,0,0.1)",
                padding: "12px 0",
              }}
            >
              <div style={{ fontWeight: 600, fontSize: "15px" }}>
                {item.title}
              </div>
              <div
                style={{
                  fontSize: "13px",
                  opacity: 0.7,
                  marginTop: "4px",
                }}
              >
                {item.content}
              </div>
            </div>
          ))}
        </div>
      );
    }

    /* ── tabs ───────────────────────────────────────────── */
    case "Tabs": {
      const items = ((p.items as string) ?? "")
        .split("\n")
        .filter(Boolean)
        .map((line) => {
          const [title, ...rest] = line.split("|");
          return { title, content: rest.join("|") };
        });
      return (
        <div style={style}>
          <div
            style={{
              display: "flex",
              gap: "0",
              borderBottom: "2px solid #e5e5e5",
            }}
          >
            {items.map((item, i) => (
              <div
                key={i}
                style={{
                  padding: "8px 20px",
                  fontWeight: i === 0 ? 600 : 400,
                  borderBottom: i === 0 ? "2px solid currentColor" : "none",
                  fontSize: "14px",
                }}
              >
                {item.title}
              </div>
            ))}
          </div>
          {items[0] && (
            <div style={{ padding: "16px 0", fontSize: "14px" }}>
              {items[0].content}
            </div>
          )}
        </div>
      );
    }

    /* ── list ───────────────────────────────────────────── */
    case "List": {
      const items = ((p.items as string) ?? "")
        .split("\n")
        .filter(Boolean);
      const Tag = p.listType === "ol" ? "ol" : "ul";
      return (
        <Tag style={{ margin: 0, paddingLeft: "20px", ...style }}>
          {items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </Tag>
      );
    }

    /* ── social links ──────────────────────────────────── */
    case "SocialLinks": {
      const links = ((p.links as string) ?? "")
        .split("\n")
        .filter(Boolean);
      return (
        <div style={{ display: "flex", gap: "12px", ...style }}>
          {links.map((link, i) => {
            let icon = "🔗";
            const lc = link.toLowerCase();
            if (lc.includes("facebook")) icon = "f";
            else if (lc.includes("twitter") || lc.includes("x.com")) icon = "𝕏";
            else if (lc.includes("instagram")) icon = "📷";
            else if (lc.includes("linkedin")) icon = "in";
            else if (lc.includes("youtube")) icon = "▶";
            else if (lc.includes("github")) icon = "⌨";
            else if (lc.includes("tiktok")) icon = "♪";
            return (
              <span
                key={i}
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  background: "rgba(0,0,0,0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "14px",
                  fontWeight: 700,
                }}
              >
                {icon}
              </span>
            );
          })}
        </div>
      );
    }

    /* ── alert ──────────────────────────────────────────── */
    case "Alert": {
      const variant = (p.variant as string) ?? "info";
      const bgMap: Record<string, string> = {
        info: "#eff6ff",
        success: "#f0fdf4",
        warning: "#fffbeb",
        error: "#fef2f2",
      };
      return (
        <div
          style={{
            padding: "12px 16px",
            borderRadius: "8px",
            background: bgMap[variant] ?? bgMap.info,
            ...style,
          }}
        >
          {p.text as string}
        </div>
      );
    }

    /* ── avatar ─────────────────────────────────────────── */
    case "Avatar": {
      const size = (p.size as string) ?? "48px";
      return (
        <img
          src={(p.src as string) ?? "https://placehold.co/96"}
          alt=""
          style={{
            width: size,
            height: size,
            borderRadius: "50%",
            objectFit: "cover",
            ...style,
          }}
        />
      );
    }

    /* ── table ──────────────────────────────────────────── */
    case "Table": {
      const headers = ((p.headers as string) ?? "").split("|");
      const rows = ((p.rows as string) ?? "")
        .split("\n")
        .filter(Boolean)
        .map((r) => r.split("|"));
      return (
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "14px",
            ...style,
          }}
        >
          <thead>
            <tr>
              {headers.map((h, i) => (
                <th
                  key={i}
                  style={{
                    textAlign: "left",
                    padding: "8px 12px",
                    borderBottom: "2px solid #e5e5e5",
                    fontWeight: 600,
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (
                  <td
                    key={j}
                    style={{
                      padding: "8px 12px",
                      borderBottom: "1px solid #f0f0f0",
                    }}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      );
    }

    /* ── utilities ──────────────────────────────────────── */
    case "Spacer":
      return <div style={style} />;

    case "Divider":
      return (
        <hr
          style={{
            border: "none",
            borderTop: "1px solid #e5e5e5",
            margin: 0,
            ...style,
          }}
        />
      );

    case "HTML":
      return null; // skip raw HTML in preview

    case "Map":
      return (
        <div
          style={{
            background: "#e5e7eb",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "200px",
            color: "#666",
            fontSize: "14px",
            borderRadius: "8px",
            ...style,
          }}
        >
          📍 Map
        </div>
      );

    case "ImageSlider":
    case "Carousel":
    case "Calendar":
    case "Countdown":
      // Simplified placeholder for complex interactive widgets
      return (
        <div
          style={{
            background: "#f3f4f6",
            padding: "24px",
            textAlign: "center",
            borderRadius: "8px",
            color: "#666",
            ...style,
          }}
        >
          {node.type}
        </div>
      );

    /* ── fallback ──────────────────────────────────────── */
    default:
      return (
        <div style={style}>
          {(node.children ?? []).map((c) => (
            <MiniNode key={c.id} node={c} />
          ))}
        </div>
      );
  }
}
