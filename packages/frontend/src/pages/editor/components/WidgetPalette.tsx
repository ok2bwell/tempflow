import React from "react";
import type { NodeType } from "@tempflow/shared";
import { WIDGET_REGISTRY } from "@tempflow/shared";
import { WIDGET_ICONS } from "./widget-icons";

const CATEGORIES: { label: string; types: NodeType[] }[] = [
  { label: "Layout", types: ["Section", "Container", "Column", "Row", "Grid"] },
  { label: "Navigation", types: ["Navbar"] },
  { label: "Content", types: ["Heading", "Text", "Image", "Button", "Video", "List", "Quote", "Icon", "Badge", "Testimonial", "PricingCard", "Alert", "Avatar", "Counter", "ImageSlider", "FAQ", "Timeline", "TeamMemberCard", "BlogPostCard", "Marquee", "Tooltip"] },
  { label: "Forms", types: ["ContactForm", "SearchBar", "NewsletterSignup"] },
  { label: "E-Commerce", types: ["ProductCard", "PriceList"] },
  { label: "Interactive", types: ["Accordion", "Tabs", "Carousel", "Calendar", "Countdown", "PopupModal"] },
  { label: "Data", types: ["Table", "ProgressBar", "Rating"] },
  { label: "Developer", types: ["CodeBlock"] },
  { label: "Utility", types: ["Spacer", "Divider", "HTML", "SocialLinks", "Map", "NotificationBar", "IframeEmbed", "CookieConsent"] },
];

interface WidgetPaletteProps {
  onDragStart: (type: NodeType) => void;
  onDragEnd: () => void;
}

export function WidgetPalette({ onDragStart, onDragEnd }: WidgetPaletteProps) {
  return (
    <div style={styles.container}>
      {CATEGORIES.map(({ label, types }) => (
        <div key={label}>
          <div style={styles.categoryLabel}>{label}</div>
          <div style={styles.grid}>
            {types.map((type) => {
              const meta = WIDGET_REGISTRY[type];
              return (
                <div
                  key={type}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("application/tempflow-widget", type);
                    e.dataTransfer.effectAllowed = "copy";
                    onDragStart(type);
                  }}
                  onDragEnd={onDragEnd}
                  style={styles.tile}
                >
                  <span style={styles.tileIcon}>{WIDGET_ICONS[type]}</span>
                  <span style={styles.tileLabel}>{meta.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: "8px", display: "flex", flexDirection: "column", gap: "12px",
  },
  categoryLabel: {
    fontSize: "10px", fontWeight: 700, textTransform: "uppercase",
    letterSpacing: "0.06em", color: "#999", marginBottom: "6px",
  },
  grid: {
    display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "6px",
  },
  tile: {
    display: "flex", flexDirection: "column", alignItems: "center",
    gap: "4px", padding: "8px 4px",
    background: "#fff", border: "1px solid #e5e5e5", borderRadius: "6px",
    cursor: "grab", fontSize: "12px", userSelect: "none",
    transition: "border-color 0.15s, box-shadow 0.15s",
  },
  tileIcon: {
    fontSize: "18px", lineHeight: 1,
  },
  tileLabel: {
    fontSize: "10px", color: "#666", textAlign: "center",
  },
};
