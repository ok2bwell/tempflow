import React, { useState, useEffect, useRef, useCallback } from "react";
import type { SchemaNode } from "@tempflow/shared";

interface StyleEditorProps {
  node: SchemaNode;
  onUpdateStyle: (nodeId: string, style: Record<string, string>) => void;
}

/* ── Preset suggestions for every property ── */

const PRESETS: Record<string, string[]> = {
  padding:         ["0", "4px", "8px", "12px", "16px", "20px 16px", "24px", "32px", "40px 20px", "60px 20px", "80px 20px"],
  margin:          ["0", "0 auto", "4px", "8px", "12px", "16px", "20px 0", "24px", "32px", "auto"],
  width:           ["auto", "100%", "50%", "fit-content", "200px", "300px", "400px", "600px"],
  maxWidth:        ["none", "100%", "600px", "800px", "1000px", "1200px", "1400px"],
  minHeight:       ["auto", "40px", "100px", "200px", "300px", "400px", "500px", "100vh"],
  gap:             ["0", "4px", "8px", "12px", "16px", "20px", "24px", "32px", "40px"],
  fontSize:        ["10px", "12px", "14px", "16px", "18px", "20px", "24px", "28px", "32px", "36px", "42px", "48px", "64px"],
  lineHeight:      ["1", "1.2", "1.4", "1.5", "1.6", "1.8", "2"],
  borderRadius:    ["0", "2px", "4px", "6px", "8px", "12px", "16px", "24px", "50%", "9999px"],
  border:          ["none", "1px solid #e5e5e5", "1px solid #ccc", "1px solid #000", "2px solid #2563eb", "2px dashed #ccc"],
  boxShadow:       ["none", "0 1px 3px rgba(0,0,0,0.1)", "0 2px 8px rgba(0,0,0,0.08)", "0 4px 12px rgba(0,0,0,0.1)", "0 8px 24px rgba(0,0,0,0.12)", "0 1px 2px rgba(0,0,0,0.05)"],
  backgroundImage: ["none", "linear-gradient(135deg, #667eea, #764ba2)", "linear-gradient(to right, #11a2ff, #04578a)", "linear-gradient(180deg, #f5f5f5, #fff)"],
};

const DISPLAY_OPTIONS   = ["flex", "block", "inline-block", "grid", "none"];
const FLEX_DIR_OPTIONS  = ["row", "column", "row-reverse", "column-reverse"];
const JUSTIFY_OPTIONS   = ["flex-start", "flex-end", "center", "space-between", "space-around", "space-evenly"];
const ALIGN_OPTIONS     = ["flex-start", "flex-end", "center", "stretch", "baseline"];
const TEXT_ALIGN_OPTIONS = ["left", "center", "right", "justify"];
const FONT_WEIGHT_OPTIONS = ["300", "400", "500", "600", "700", "800", "900"];

export function StyleEditor({ node, onUpdateStyle }: StyleEditorProps) {
  const style = node.style as Record<string, unknown>;
  const display = String(style.display ?? "");
  const isFlex = display === "flex";
  const isContent = ["Heading", "Text", "Button", "Quote", "Badge", "List", "Icon", "Testimonial", "PricingCard", "Alert", "Counter", "Accordion", "Tabs"].includes(node.type);

  const handleChange = (key: string, val: string) => {
    onUpdateStyle(node.id, { [key]: val });
  };

  return (
    <div>
      {/* Layout */}
      <div style={sty.section}>
        <div style={sty.sectionTitle}>Layout</div>
        <StyleSelect label="Display" value={display} options={DISPLAY_OPTIONS} onChange={(v) => handleChange("display", v)} />
        {isFlex && (
          <>
            <StyleSelect label="Direction" value={String(style.flexDirection ?? "row")} options={FLEX_DIR_OPTIONS} onChange={(v) => handleChange("flexDirection", v)} />
            <StyleSelect label="Justify" value={String(style.justifyContent ?? "")} options={JUSTIFY_OPTIONS} onChange={(v) => handleChange("justifyContent", v)} />
            <StyleSelect label="Align" value={String(style.alignItems ?? "")} options={ALIGN_OPTIONS} onChange={(v) => handleChange("alignItems", v)} />
          </>
        )}
        <ComboField label="Padding" value={String(style.padding ?? "")} presets={PRESETS.padding} onChange={(v) => handleChange("padding", v)} />
        <ComboField label="Margin" value={String(style.margin ?? "")} presets={PRESETS.margin} onChange={(v) => handleChange("margin", v)} />
        <ComboField label="Width" value={String(style.width ?? "")} presets={PRESETS.width} onChange={(v) => handleChange("width", v)} />
        <ComboField label="Max Width" value={String(style.maxWidth ?? "")} presets={PRESETS.maxWidth} onChange={(v) => handleChange("maxWidth", v)} />
        <ComboField label="Min Height" value={String(style.minHeight ?? "")} presets={PRESETS.minHeight} onChange={(v) => handleChange("minHeight", v)} />
        <ComboField label="Gap" value={String(style.gap ?? "")} presets={PRESETS.gap} onChange={(v) => handleChange("gap", v)} />
      </div>

      {/* Typography */}
      {isContent && (
        <div style={sty.section}>
          <div style={sty.sectionTitle}>Typography</div>
          <ComboField label="Font Size" value={String(style.fontSize ?? "")} presets={PRESETS.fontSize} onChange={(v) => handleChange("fontSize", v)} />
          <StyleSelect label="Font Weight" value={String(style.fontWeight ?? "")} options={FONT_WEIGHT_OPTIONS} onChange={(v) => handleChange("fontWeight", v)} />
          <ComboField label="Line Height" value={String(style.lineHeight ?? "")} presets={PRESETS.lineHeight} onChange={(v) => handleChange("lineHeight", v)} />
          <StyleSelect label="Text Align" value={String(style.textAlign ?? "")} options={TEXT_ALIGN_OPTIONS} onChange={(v) => handleChange("textAlign", v)} />
          <ColorField label="Color" value={String(style.color ?? "")} onChange={(v) => handleChange("color", v)} />
        </div>
      )}

      {/* Background */}
      <div style={sty.section}>
        <div style={sty.sectionTitle}>Background</div>
        <ColorField label="Background" value={String(style.backgroundColor ?? "")} onChange={(v) => handleChange("backgroundColor", v)} />
        <ComboField label="Bg Image" value={String(style.backgroundImage ?? "")} presets={PRESETS.backgroundImage} onChange={(v) => handleChange("backgroundImage", v)} />
      </div>

      {/* Border */}
      <div style={sty.section}>
        <div style={sty.sectionTitle}>Border</div>
        <ComboField label="Radius" value={String(style.borderRadius ?? "")} presets={PRESETS.borderRadius} onChange={(v) => handleChange("borderRadius", v)} />
        <ComboField label="Border" value={String(style.border ?? "")} presets={PRESETS.border} onChange={(v) => handleChange("border", v)} />
        <ComboField label="Box Shadow" value={String(style.boxShadow ?? "")} presets={PRESETS.boxShadow} onChange={(v) => handleChange("boxShadow", v)} />
      </div>
    </div>
  );
}

/* ── Hooks ── */

function useDebouncedCallback(fn: (val: string) => void, delay: number) {
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const fnRef = useRef(fn);
  fnRef.current = fn;
  return useCallback((val: string) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => fnRef.current(val), delay);
  }, [delay]);
}

/* ── Combo field: text input + dropdown presets ── */

function ComboField({ label, value, presets, onChange }: {
  label: string; value: string; presets: string[]; onChange: (v: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  useEffect(() => { setDraft(value); }, [value]);

  const debouncedChange = useDebouncedCallback(onChange, 150);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setDraft(v);
    debouncedChange(v);
  };

  const pickPreset = (preset: string) => {
    setDraft(preset);
    onChange(preset);
    setOpen(false);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div style={sty.field} ref={wrapRef}>
      <label style={sty.label}>{label}</label>
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex" }}>
          <input
            style={{ ...sty.comboInput, borderRight: "none", borderTopRightRadius: 0, borderBottomRightRadius: 0 }}
            value={draft}
            onChange={handleInput}
            onBlur={() => { if (draft !== value) onChange(draft); }}
            onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
            placeholder="Custom..."
          />
          <button
            type="button"
            style={sty.comboBtn}
            onClick={() => setOpen(!open)}
            tabIndex={-1}
          >
            <span style={{ fontSize: "8px", lineHeight: 1 }}>{open ? "\u25B2" : "\u25BC"}</span>
          </button>
        </div>
        {open && (
          <div style={sty.dropdown}>
            {value && (
              <button style={{ ...sty.dropItem, color: "#dc2626", fontStyle: "italic" }} onClick={() => pickPreset("")}>
                Clear
              </button>
            )}
            {presets.map((p) => (
              <button
                key={p}
                style={{ ...sty.dropItem, ...(p === draft ? sty.dropItemActive : {}) }}
                onClick={() => pickPreset(p)}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Select ── */

function StyleSelect({ label, value, options, onChange }: {
  label: string; value: string; options: string[]; onChange: (v: string) => void;
}) {
  return (
    <div style={sty.field}>
      <label style={sty.label}>{label}</label>
      <select style={sty.input} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">—</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </div>
  );
}

/* ── Color field ── */

function toHex7(raw: string): string {
  if (/^#[0-9a-fA-F]{6}$/.test(raw)) return raw;
  const m3 = raw.match(/^#([0-9a-fA-F])([0-9a-fA-F])([0-9a-fA-F])$/);
  if (m3) return `#${m3[1]}${m3[1]}${m3[2]}${m3[2]}${m3[3]}${m3[3]}`;
  return "#000000";
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => { setDraft(value); }, [value]);

  const debouncedChange = useDebouncedCallback(onChange, 100);

  const handleTextInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setDraft(v);
    debouncedChange(v);
  };

  const handlePickerInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setDraft(v);
    onChange(v);
  };

  return (
    <div style={sty.field}>
      <label style={sty.label}>{label}</label>
      <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
        <input
          type="color"
          value={toHex7(draft || value || "#000000")}
          onChange={handlePickerInput}
          style={{
            width: "28px", height: "28px", padding: 0,
            border: "1px solid #ddd", borderRadius: "4px",
            cursor: "pointer", flexShrink: 0, background: "none",
          }}
          title="Pick a color"
        />
        <input
          style={{ ...sty.input, flex: 1 }}
          value={draft}
          onChange={handleTextInput}
          onBlur={() => { if (draft !== value) onChange(draft); }}
          onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
          placeholder="#000000"
        />
      </div>
    </div>
  );
}

/* ── Styles ── */

const sty: Record<string, React.CSSProperties> = {
  section: {
    padding: "10px 12px", borderBottom: "1px solid #eee",
    display: "flex", flexDirection: "column", gap: "6px",
  },
  sectionTitle: {
    fontSize: "11px", fontWeight: 700, textTransform: "uppercase",
    letterSpacing: "0.05em", color: "#888",
  },
  field: {
    display: "flex", flexDirection: "column", gap: "2px",
  },
  label: {
    fontSize: "11px", color: "#666",
  },
  input: {
    padding: "4px 8px", border: "1px solid #ddd", borderRadius: "4px",
    fontSize: "12px", fontFamily: "inherit", outline: "none",
    width: "100%", boxSizing: "border-box",
  },
  comboInput: {
    padding: "4px 8px", border: "1px solid #ddd", borderRadius: "4px",
    fontSize: "12px", fontFamily: "inherit", outline: "none",
    flex: 1, minWidth: 0, boxSizing: "border-box",
  },
  comboBtn: {
    padding: "0 8px", border: "1px solid #ddd", borderRadius: "0 4px 4px 0",
    background: "#f5f5f5", cursor: "pointer", display: "flex",
    alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  dropdown: {
    position: "absolute", top: "100%", left: 0, right: 0,
    zIndex: 200, background: "#fff", border: "1px solid #ddd",
    borderRadius: "0 0 6px 6px", boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
    maxHeight: "180px", overflowY: "auto",
  },
  dropItem: {
    display: "block", width: "100%", padding: "5px 10px",
    background: "none", border: "none", fontSize: "12px",
    textAlign: "left", cursor: "pointer", whiteSpace: "nowrap",
    overflow: "hidden", textOverflow: "ellipsis",
  },
  dropItemActive: {
    background: "#dbeafe", fontWeight: 600,
  },
};
