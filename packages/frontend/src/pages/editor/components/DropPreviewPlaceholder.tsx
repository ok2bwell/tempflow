import React, { useEffect } from "react";
import type { NodeType } from "@tempflow/shared";
import { WIDGET_REGISTRY } from "@tempflow/shared";
import { WIDGET_ICONS } from "./widget-icons";

let injected = false;
function injectKeyframes() {
  if (injected) return;
  const style = document.createElement("style");
  style.textContent = `
    @keyframes tf-drop-pulse {
      0%, 100% { opacity: 0.8; }
      50% { opacity: 1; }
    }
  `;
  document.head.appendChild(style);
  injected = true;
}

interface DropPreviewPlaceholderProps {
  widgetType: NodeType;
  orientation: "horizontal" | "vertical";
  actionLabel?: string;
}

export function DropPreviewPlaceholder({
  widgetType,
  orientation,
  actionLabel,
}: DropPreviewPlaceholderProps) {
  useEffect(() => { injectKeyframes(); }, []);

  const meta = WIDGET_REGISTRY[widgetType];
  const icon = WIDGET_ICONS[widgetType] ?? "?";
  const isVertical = orientation === "vertical";

  return (
    <div style={{
      display: "flex",
      flexDirection: isVertical ? "column" : "row",
      alignItems: "center",
      justifyContent: "center",
      gap: isVertical ? "4px" : "8px",
      padding: isVertical ? "8px 4px" : "6px 16px",
      background: "#eff6ff",
      border: "2px dashed #3b82f6",
      borderRadius: "6px",
      pointerEvents: "none" as const,
      height: isVertical ? "100%" : "36px",
      width: isVertical ? "100%" : undefined,
      animation: "tf-drop-pulse 1.2s ease-in-out infinite",
      boxShadow: "0 2px 8px rgba(37,99,235,0.15)",
      boxSizing: "border-box" as const,
    }}>
      <span style={{ fontSize: isVertical ? "14px" : "16px", lineHeight: 1 }}>{icon}</span>
      <span style={{
        fontSize: "11px",
        fontWeight: 700,
        color: "#2563eb",
        whiteSpace: "nowrap",
      }}>
        {meta?.label ?? widgetType}
      </span>
      {actionLabel && (
        <span style={{
          fontSize: "10px",
          color: "#60a5fa",
          fontWeight: 500,
          whiteSpace: "nowrap",
        }}>
          {isVertical ? "" : "\u00B7 "}{actionLabel}
        </span>
      )}
    </div>
  );
}
