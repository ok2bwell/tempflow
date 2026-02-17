import React, { useState, useEffect, useRef, useCallback } from "react";
import type { SchemaNode } from "@tempflow/shared";
import { ImagePicker } from "./ImagePicker";
import type { PageResponse } from "../../../api/sites.api";

interface PropsEditorProps {
  node: SchemaNode;
  onUpdateProps: (nodeId: string, props: Record<string, unknown>) => void;
  siteId: string;
  sitePages: PageResponse[];
}

export function PropsEditor({ node, onUpdateProps, siteId, sitePages }: PropsEditorProps) {
  const props = node.props as Record<string, unknown>;

  switch (node.type) {
    case "Heading":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Content</div>
          <LiveTextArea
            label="Text"
            value={String(props.text ?? "")}
            onChange={(v) => onUpdateProps(node.id, { text: v })}
          />
          <SelectField
            label="Level"
            value={String(props.level ?? "h2")}
            options={["h1", "h2", "h3", "h4", "h5", "h6"]}
            onChange={(v) => onUpdateProps(node.id, { level: v })}
          />
        </div>
      );
    case "Text":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Content</div>
          <LiveTextArea
            label="Text"
            value={String(props.text ?? "")}
            onChange={(v) => onUpdateProps(node.id, { text: v })}
          />
        </div>
      );
    case "Image":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Image</div>
          <ImagePicker
            label="Source URL"
            value={String(props.src ?? "")}
            onChange={(v) => onUpdateProps(node.id, { src: v })}
            siteId={siteId}
          />
          <LiveField
            label="Alt Text"
            value={String(props.alt ?? "")}
            onChange={(v) => onUpdateProps(node.id, { alt: v })}
          />
        </div>
      );
    case "Button":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Button</div>
          <LiveField
            label="Text"
            value={String(props.text ?? "")}
            onChange={(v) => onUpdateProps(node.id, { text: v })}
          />
          <LiveField
            label="Link (href)"
            value={String(props.href ?? "")}
            onChange={(v) => onUpdateProps(node.id, { href: v })}
          />
        </div>
      );
    case "Video":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Video</div>
          <LiveField
            label="Embed URL"
            value={String(props.url ?? "")}
            onChange={(v) => onUpdateProps(node.id, { url: v })}
          />
          <LiveField
            label="Title"
            value={String(props.title ?? "")}
            onChange={(v) => onUpdateProps(node.id, { title: v })}
          />
        </div>
      );
    case "List":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>List</div>
          <SelectField
            label="Type"
            value={String(props.listType ?? "ul")}
            options={["ul", "ol"]}
            onChange={(v) => onUpdateProps(node.id, { listType: v })}
          />
          <SimpleListManager
            label="Items"
            placeholder="e.g. First item"
            value={String(props.items ?? "")}
            onChange={(v) => onUpdateProps(node.id, { items: v })}
          />
        </div>
      );
    case "Quote":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Quote</div>
          <LiveTextArea
            label="Quote Text"
            value={String(props.text ?? "")}
            onChange={(v) => onUpdateProps(node.id, { text: v })}
          />
          <LiveField
            label="Citation"
            value={String(props.citation ?? "")}
            onChange={(v) => onUpdateProps(node.id, { citation: v })}
          />
        </div>
      );
    case "Icon":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Icon</div>
          <LiveField
            label="Emoji"
            value={String(props.emoji ?? "")}
            onChange={(v) => onUpdateProps(node.id, { emoji: v })}
          />
          <LiveField
            label="Label"
            value={String(props.label ?? "")}
            onChange={(v) => onUpdateProps(node.id, { label: v })}
          />
        </div>
      );
    case "Badge":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Badge</div>
          <LiveField
            label="Text"
            value={String(props.text ?? "")}
            onChange={(v) => onUpdateProps(node.id, { text: v })}
          />
        </div>
      );
    case "Grid":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Grid</div>
          <SelectField
            label="Columns"
            value={String(props.columns ?? "2")}
            options={["1", "2", "3", "4", "5", "6"]}
            onChange={(v) => onUpdateProps(node.id, { columns: v })}
          />
        </div>
      );
    case "HTML":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Custom HTML</div>
          <LiveTextArea
            label="HTML Code"
            value={String(props.code ?? "")}
            onChange={(v) => onUpdateProps(node.id, { code: v })}
          />
        </div>
      );
    case "SocialLinks":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Social Links</div>
          <SocialLinkManager
            value={String(props.links ?? "")}
            onChange={(v) => onUpdateProps(node.id, { links: v })}
          />
        </div>
      );
    case "Map":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Map</div>
          <MapLocationPicker
            embedUrl={String(props.embedUrl ?? "")}
            onChange={(url) => onUpdateProps(node.id, { embedUrl: url })}
          />
          <LiveField
            label="Title"
            value={String(props.title ?? "")}
            onChange={(v) => onUpdateProps(node.id, { title: v })}
          />
        </div>
      );
    case "Testimonial":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Testimonial</div>
          <LiveTextArea
            label="Quote"
            value={String(props.text ?? "")}
            onChange={(v) => onUpdateProps(node.id, { text: v })}
          />
          <LiveField
            label="Name"
            value={String(props.name ?? "")}
            onChange={(v) => onUpdateProps(node.id, { name: v })}
          />
          <LiveField
            label="Role"
            value={String(props.role ?? "")}
            onChange={(v) => onUpdateProps(node.id, { role: v })}
          />
          <ImagePicker
            label="Avatar URL"
            value={String(props.avatar ?? "")}
            onChange={(v) => onUpdateProps(node.id, { avatar: v })}
            siteId={siteId}
          />
        </div>
      );
    case "PricingCard":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Pricing Card</div>
          <LiveField
            label="Title"
            value={String(props.title ?? "")}
            onChange={(v) => onUpdateProps(node.id, { title: v })}
          />
          <LiveField
            label="Price"
            value={String(props.price ?? "")}
            onChange={(v) => onUpdateProps(node.id, { price: v })}
          />
          <LiveField
            label="Period"
            value={String(props.period ?? "")}
            onChange={(v) => onUpdateProps(node.id, { period: v })}
          />
          <SimpleListManager
            label="Features"
            placeholder="e.g. Unlimited storage"
            value={String(props.features ?? "")}
            onChange={(v) => onUpdateProps(node.id, { features: v })}
          />
          <LiveField
            label="Button Text"
            value={String(props.ctaText ?? "")}
            onChange={(v) => onUpdateProps(node.id, { ctaText: v })}
          />
          <LiveField
            label="Button Link"
            value={String(props.ctaHref ?? "")}
            onChange={(v) => onUpdateProps(node.id, { ctaHref: v })}
          />
          <SelectField
            label="Highlighted"
            value={String(props.highlighted ?? "false")}
            options={["false", "true"]}
            onChange={(v) => onUpdateProps(node.id, { highlighted: v })}
          />
        </div>
      );
    case "Alert":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Alert</div>
          <SelectField
            label="Variant"
            value={String(props.variant ?? "info")}
            options={["info", "success", "warning", "error"]}
            onChange={(v) => onUpdateProps(node.id, { variant: v })}
          />
          <LiveTextArea
            label="Message"
            value={String(props.text ?? "")}
            onChange={(v) => onUpdateProps(node.id, { text: v })}
          />
        </div>
      );
    case "Avatar":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Avatar</div>
          <ImagePicker
            label="Image URL"
            value={String(props.src ?? "")}
            onChange={(v) => onUpdateProps(node.id, { src: v })}
            siteId={siteId}
          />
          <LiveField
            label="Alt Text"
            value={String(props.alt ?? "")}
            onChange={(v) => onUpdateProps(node.id, { alt: v })}
          />
          <SelectField
            label="Size (px)"
            value={String(props.size ?? "80")}
            options={["40", "60", "80", "100", "120", "160"]}
            onChange={(v) => onUpdateProps(node.id, { size: v })}
          />
        </div>
      );
    case "Counter":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Counter</div>
          <LiveField
            label="Value"
            value={String(props.value ?? "")}
            onChange={(v) => onUpdateProps(node.id, { value: v })}
          />
          <LiveField
            label="Label"
            value={String(props.label ?? "")}
            onChange={(v) => onUpdateProps(node.id, { label: v })}
          />
        </div>
      );
    case "Calendar":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Event Calendar</div>
          <LiveField
            label="Title"
            value={String(props.title ?? "")}
            onChange={(v) => onUpdateProps(node.id, { title: v })}
          />
          <SelectField
            label="Default View"
            value={String(props.defaultView ?? "list")}
            options={["list", "month"]}
            onChange={(v) => onUpdateProps(node.id, { defaultView: v })}
          />
          <EventManager
            value={String(props.events ?? "")}
            onChange={(v) => onUpdateProps(node.id, { events: v })}
            siteId={siteId}
          />
        </div>
      );
    case "Countdown":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Countdown</div>
          <LiveField
            label="Target Date"
            value={String(props.targetDate ?? "")}
            onChange={(v) => onUpdateProps(node.id, { targetDate: v })}
          />
          <LiveField
            label="Label"
            value={String(props.label ?? "")}
            onChange={(v) => onUpdateProps(node.id, { label: v })}
          />
        </div>
      );
    case "ProgressBar":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Progress Bar</div>
          <LiveField
            label="Value (0-100)"
            value={String(props.value ?? "")}
            onChange={(v) => onUpdateProps(node.id, { value: v })}
          />
          <LiveField
            label="Label"
            value={String(props.label ?? "")}
            onChange={(v) => onUpdateProps(node.id, { label: v })}
          />
          <SelectField
            label="Show Percent"
            value={String(props.showPercent ?? "true")}
            options={["true", "false"]}
            onChange={(v) => onUpdateProps(node.id, { showPercent: v })}
          />
        </div>
      );
    case "Rating":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Rating</div>
          <SelectField
            label="Stars"
            value={String(props.value ?? "4")}
            options={["0", "1", "2", "3", "4", "5"]}
            onChange={(v) => onUpdateProps(node.id, { value: v })}
          />
          <SelectField
            label="Max Stars"
            value={String(props.max ?? "5")}
            options={["3", "4", "5", "6", "7", "10"]}
            onChange={(v) => onUpdateProps(node.id, { max: v })}
          />
        </div>
      );
    case "Table":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Table</div>
          <TableManager
            headers={String(props.headers ?? "")}
            rows={String(props.rows ?? "")}
            onChangeHeaders={(v) => onUpdateProps(node.id, { headers: v })}
            onChangeRows={(v) => onUpdateProps(node.id, { rows: v })}
          />
        </div>
      );
    case "Accordion":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Accordion</div>
          <TitleContentManager
            label="Panels"
            titleLabel="Title"
            contentLabel="Content"
            value={String(props.items ?? "")}
            onChange={(v) => onUpdateProps(node.id, { items: v })}
          />
        </div>
      );
    case "Tabs":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Tabs</div>
          <TitleContentManager
            label="Tabs"
            titleLabel="Tab Title"
            contentLabel="Tab Content"
            value={String(props.items ?? "")}
            onChange={(v) => onUpdateProps(node.id, { items: v })}
          />
        </div>
      );
    case "Carousel":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Carousel</div>
          <CarouselItemManager
            value={String(props.items ?? "")}
            onChange={(v) => onUpdateProps(node.id, { items: v })}
            siteId={siteId}
          />
          <SelectField
            label="Visible Items"
            value={String(props.visibleCount ?? "4")}
            options={["1", "2", "3", "4", "5", "6"]}
            onChange={(v) => onUpdateProps(node.id, { visibleCount: v })}
          />
          <SelectField
            label="Speed (seconds)"
            value={String(props.speed ?? "3")}
            options={["1", "2", "3", "4", "5", "8", "10"]}
            onChange={(v) => onUpdateProps(node.id, { speed: v })}
          />
          <SelectField
            label="Auto Play"
            value={String(props.autoPlay ?? "true")}
            options={["true", "false"]}
            onChange={(v) => onUpdateProps(node.id, { autoPlay: v })}
          />
        </div>
      );
    case "ImageSlider":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Image Slider</div>
          <ImageSliderItemManager
            value={String(props.items ?? "")}
            onChange={(v) => onUpdateProps(node.id, { items: v })}
            siteId={siteId}
          />
          <SelectField
            label="Transition"
            value={String(props.transition ?? "fade")}
            options={["fade", "slide"]}
            onChange={(v) => onUpdateProps(node.id, { transition: v })}
          />
          <SelectField
            label="Speed (seconds)"
            value={String(props.speed ?? "5")}
            options={["2", "3", "4", "5", "7", "10"]}
            onChange={(v) => onUpdateProps(node.id, { speed: v })}
          />
          <SelectField
            label="Auto Play"
            value={String(props.autoPlay ?? "true")}
            options={["true", "false"]}
            onChange={(v) => onUpdateProps(node.id, { autoPlay: v })}
          />
          <SelectField
            label="Show Dots"
            value={String(props.showDots ?? "true")}
            options={["true", "false"]}
            onChange={(v) => onUpdateProps(node.id, { showDots: v })}
          />
          <SelectField
            label="Show Arrows"
            value={String(props.showArrows ?? "true")}
            options={["true", "false"]}
            onChange={(v) => onUpdateProps(node.id, { showArrows: v })}
          />
        </div>
      );
    case "Navbar":
      return (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Navigation Bar</div>
          <SelectField
            label="Variant"
            value={String(props.variant ?? "classic")}
            options={["classic", "centered", "elevated", "split", "stacked", "transparent", "double", "floating", "minimal", "mega", "bold", "hamburger"]}
            onChange={(v) => onUpdateProps(node.id, { variant: v })}
          />
          <SelectField
            label="Logo Type"
            value={String(props.logoType ?? "text")}
            options={["text", "image"]}
            onChange={(v) => onUpdateProps(node.id, { logoType: v })}
          />
          {String(props.logoType ?? "text") === "image" ? (
            <ImagePicker
              label="Logo Image"
              value={String(props.logo ?? "")}
              onChange={(v) => onUpdateProps(node.id, { logo: v })}
              siteId={siteId}
            />
          ) : (
            <LiveField
              label="Logo Text"
              value={String(props.logo ?? "")}
              onChange={(v) => onUpdateProps(node.id, { logo: v })}
            />
          )}
          {String(props.variant ?? "classic") === "double" && (
            <LiveField
              label="Top Bar Text"
              value={String(props.topBarText ?? "")}
              onChange={(v) => onUpdateProps(node.id, { topBarText: v })}
            />
          )}
          <ImagePicker
            label="Background Image"
            value={String(props.bgImage ?? "")}
            onChange={(v) => onUpdateProps(node.id, { bgImage: v })}
            siteId={siteId}
          />
          <NavLinkManager
            value={String(props.links ?? "")}
            onChange={(v) => onUpdateProps(node.id, { links: v })}
            sitePages={sitePages}
          />
          <SelectField
            label="Sticky"
            value={String(props.sticky ?? "false")}
            options={["false", "true"]}
            onChange={(v) => onUpdateProps(node.id, { sticky: v })}
          />
        </div>
      );
    default:
      return null;
  }
}

/** Debounce hook */
function useDebouncedCallback(fn: (val: string) => void, delay: number) {
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const fnRef = useRef(fn);
  fnRef.current = fn;

  return useCallback((val: string) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => fnRef.current(val), delay);
  }, [delay]);
}

/** Map location picker — search by address or paste embed URL. */
function MapLocationPicker({ embedUrl, onChange }: { embedUrl: string; onChange: (url: string) => void }) {
  const [address, setAddress] = useState("");
  const [mode, setMode] = useState<"address" | "url">("address");

  const generateEmbedUrl = (addr: string) => {
    const q = encodeURIComponent(addr);
    return `https://www.google.com/maps/embed/v1/place?key=&q=${q}`;
  };

  // Try to extract address from existing embed URL
  const currentAddress = (() => {
    try {
      const url = new URL(embedUrl);
      const q = url.searchParams.get("q");
      if (q) return decodeURIComponent(q);
      // Check for older embed format
      const pb = url.searchParams.get("pb");
      if (pb) return "";
    } catch { /* ignore */ }
    return "";
  })();

  const handleSearch = () => {
    if (!address.trim()) return;
    const q = encodeURIComponent(address.trim());
    onChange(`https://www.google.com/maps?q=${q}&output=embed`);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <div style={{ display: "flex", gap: "4px" }}>
        <button
          type="button"
          onClick={() => setMode("address")}
          style={{
            ...mapModeBtn,
            ...(mode === "address" ? mapModeBtnActive : {}),
          }}
        >
          Search Address
        </button>
        <button
          type="button"
          onClick={() => setMode("url")}
          style={{
            ...mapModeBtn,
            ...(mode === "url" ? mapModeBtnActive : {}),
          }}
        >
          Embed URL
        </button>
      </div>
      {mode === "address" ? (
        <>
          <input
            type="text"
            placeholder="e.g. 123 Main St, New York, NY"
            value={address || currentAddress}
            onChange={(e) => setAddress(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleSearch(); }}
            style={mapInput}
          />
          <button
            type="button"
            onClick={handleSearch}
            style={mapSearchBtn}
          >
            Load Map
          </button>
        </>
      ) : (
        <>
          <input
            type="text"
            placeholder="Paste Google Maps embed URL..."
            value={embedUrl}
            onChange={(e) => onChange(e.target.value)}
            style={mapInput}
          />
          <span style={{ fontSize: "10px", color: "#999", lineHeight: 1.3 }}>
            Go to Google Maps → Share → Embed → copy the src URL
          </span>
        </>
      )}
    </div>
  );
}

const mapModeBtn: React.CSSProperties = {
  flex: 1, padding: "4px 8px", fontSize: "10px", fontWeight: 600,
  border: "1px solid #ddd", borderRadius: "4px", cursor: "pointer",
  background: "#f9fafb", color: "#666", textAlign: "center",
};
const mapModeBtnActive: React.CSSProperties = {
  background: "#2563eb", color: "#fff", borderColor: "#2563eb",
};
const mapInput: React.CSSProperties = {
  width: "100%", padding: "6px 8px", fontSize: "12px",
  border: "1px solid #ddd", borderRadius: "4px",
  boxSizing: "border-box",
};
const mapSearchBtn: React.CSSProperties = {
  padding: "6px 12px", fontSize: "11px", fontWeight: 600,
  background: "#2563eb", color: "#fff", border: "none",
  borderRadius: "4px", cursor: "pointer",
};

/** Text input with live preview (debounced 150ms). */
function LiveField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => { setDraft(value); }, [value]);

  const debouncedChange = useDebouncedCallback(onChange, 150);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setDraft(v);
    debouncedChange(v);
  };

  return (
    <div style={styles.field}>
      <label style={styles.label}>{label}</label>
      <input
        style={styles.input}
        value={draft}
        onChange={handleInput}
        onBlur={() => { if (draft !== value) onChange(draft); }}
        onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
      />
    </div>
  );
}

/** Textarea with live preview (debounced 150ms). */
function LiveTextArea({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => { setDraft(value); }, [value]);

  const debouncedChange = useDebouncedCallback(onChange, 150);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const v = e.target.value;
    setDraft(v);
    debouncedChange(v);
  };

  return (
    <div style={styles.field}>
      <label style={styles.label}>{label}</label>
      <textarea
        style={{ ...styles.input, minHeight: "60px", resize: "vertical" }}
        value={draft}
        onChange={handleInput}
        onBlur={() => { if (draft !== value) onChange(draft); }}
      />
    </div>
  );
}

function SelectField({ label, value, options, onChange }: {
  label: string; value: string; options: string[]; onChange: (v: string) => void;
}) {
  return (
    <div style={styles.field}>
      <label style={styles.label}>{label}</label>
      <select
        style={styles.input}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </div>
  );
}

/* ── Carousel Item Manager ────────────────────────────────────────── */

interface CarouselItemData {
  imageUrl: string;
  alt: string;
}

function parseCarouselItems(raw: string): CarouselItemData[] {
  if (!raw.trim()) return [];
  return raw.split("\n").filter(Boolean).map((line) => {
    const [imageUrl = "", alt = ""] = line.split("|");
    return { imageUrl: imageUrl.trim(), alt: alt.trim() };
  });
}

function serializeCarouselItems(items: CarouselItemData[]): string {
  return items.map((it) => `${it.imageUrl}|${it.alt}`).join("\n");
}

function CarouselItemManager({ value, onChange, siteId }: { value: string; onChange: (v: string) => void; siteId: string }) {
  const [items, setItems] = useState<CarouselItemData[]>(() => parseCarouselItems(value));
  const [modalIdx, setModalIdx] = useState<number | null>(null);

  useEffect(() => { setItems(parseCarouselItems(value)); }, [value]);

  const commit = (updated: CarouselItemData[]) => {
    setItems(updated);
    onChange(serializeCarouselItems(updated));
  };

  const handleSave = (item: CarouselItemData) => {
    if (modalIdx === -1) {
      commit([...items, item]);
    } else if (modalIdx !== null) {
      const updated = [...items];
      updated[modalIdx] = item;
      commit(updated);
    }
    setModalIdx(null);
  };

  const handleDelete = (idx: number) => {
    commit(items.filter((_, i) => i !== idx));
  };

  const handleMoveUp = (idx: number) => {
    if (idx <= 0) return;
    const updated = [...items];
    [updated[idx - 1], updated[idx]] = [updated[idx], updated[idx - 1]];
    commit(updated);
  };

  const handleMoveDown = (idx: number) => {
    if (idx >= items.length - 1) return;
    const updated = [...items];
    [updated[idx], updated[idx + 1]] = [updated[idx + 1], updated[idx]];
    commit(updated);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <label style={evtStyles.label}>Items ({items.length})</label>
      {items.length === 0 && (
        <div style={{ fontSize: "11px", color: "#999", padding: "8px 0" }}>No items yet.</div>
      )}
      {items.map((item, idx) => (
        <div key={idx} style={evtStyles.eventRow}>
          {item.imageUrl && (
            <img
              src={item.imageUrl}
              alt={item.alt}
              style={{ width: "36px", height: "36px", objectFit: "cover", borderRadius: "4px", flexShrink: 0, background: "#f3f4f6" }}
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
          )}
          <div style={evtStyles.eventInfo}>
            <div style={evtStyles.eventTitle}>{item.alt || "Untitled"}</div>
            <div style={evtStyles.eventDate}>{item.imageUrl ? item.imageUrl.slice(0, 35) + (item.imageUrl.length > 35 ? "..." : "") : "No URL"}</div>
          </div>
          <div style={evtStyles.eventActions}>
            {idx > 0 && (
              <button onClick={() => handleMoveUp(idx)} style={evtStyles.iconBtn} title="Move up">&#9650;</button>
            )}
            {idx < items.length - 1 && (
              <button onClick={() => handleMoveDown(idx)} style={evtStyles.iconBtn} title="Move down">&#9660;</button>
            )}
            <button onClick={() => setModalIdx(idx)} style={evtStyles.iconBtn} title="Edit">&#9998;</button>
            <button onClick={() => handleDelete(idx)} style={{ ...evtStyles.iconBtn, color: "#dc2626" }} title="Delete">&#10005;</button>
          </div>
        </div>
      ))}
      <button onClick={() => setModalIdx(-1)} style={evtStyles.addBtn}>+ Add Item</button>
      {modalIdx !== null && (
        <CarouselItemFormModal
          initial={modalIdx >= 0 ? items[modalIdx] : undefined}
          onSave={handleSave}
          onCancel={() => setModalIdx(null)}
          siteId={siteId}
        />
      )}
    </div>
  );
}

function CarouselItemFormModal({ initial, onSave, onCancel, siteId }: {
  initial?: CarouselItemData;
  onSave: (item: CarouselItemData) => void;
  onCancel: () => void;
  siteId: string;
}) {
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [alt, setAlt] = useState(initial?.alt ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl.trim()) return;
    onSave({ imageUrl: imageUrl.trim(), alt: alt.trim() });
  };

  return (
    <div style={evtStyles.overlay} onClick={onCancel}>
      <div style={{ ...evtStyles.modal, width: "380px" }} onClick={(e) => e.stopPropagation()}>
        <div style={evtStyles.modalHeader}>
          <span style={{ fontWeight: 600, fontSize: "14px" }}>{initial ? "Edit Item" : "Add Item"}</span>
          <button onClick={onCancel} style={evtStyles.closeBtn}>&#10005;</button>
        </div>
        <form onSubmit={handleSubmit} style={evtStyles.form}>
          <ImagePicker
            label="Image URL *"
            value={imageUrl}
            onChange={(v) => setImageUrl(v)}
            siteId={siteId}
          />
          <div style={evtStyles.formField}>
            <label style={evtStyles.formLabel}>Alt Text / Label</label>
            <input style={evtStyles.formInput} value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="e.g. Logo 1" />
          </div>
          <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end", marginTop: "4px" }}>
            <button type="button" onClick={onCancel} style={evtStyles.cancelBtn}>Cancel</button>
            <button type="submit" style={evtStyles.saveBtn} disabled={!imageUrl.trim()}>
              {initial ? "Save Changes" : "Add Item"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Calendar Event Manager ───────────────────────────────────────── */

interface CalendarEventData {
  title: string;
  startDate: string;
  endDate: string;
  time: string;
  location: string;
  description: string;
  imageUrl: string;
}

function parseEventsRaw(raw: string): CalendarEventData[] {
  if (!raw.trim()) return [];
  return raw.split("\n").filter(Boolean).map((line) => {
    const [title = "", startDate = "", endDate = "", time = "", location = "", description = "", imageUrl = ""] = line.split("|");
    return { title: title.trim(), startDate: startDate.trim(), endDate: endDate.trim(), time: time.trim(), location: location.trim(), description: description.trim(), imageUrl: imageUrl.trim() };
  });
}

function serializeEvents(events: CalendarEventData[]): string {
  return events.map((e) =>
    [e.title, e.startDate, e.endDate, e.time, e.location, e.description, e.imageUrl].join("|")
  ).join("\n");
}

function formatEventDate(e: CalendarEventData): string {
  const fmt = (d: string) => {
    const dt = new Date(d + "T00:00:00");
    return isNaN(dt.getTime()) ? d : dt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };
  if (!e.startDate) return "";
  const start = fmt(e.startDate);
  if (e.endDate && e.endDate !== e.startDate) return `${start} – ${fmt(e.endDate)}`;
  return start;
}

function EventManager({ value, onChange, siteId }: { value: string; onChange: (v: string) => void; siteId: string }) {
  const [events, setEvents] = useState<CalendarEventData[]>(() => parseEventsRaw(value));
  const [modalIdx, setModalIdx] = useState<number | null>(null); // null=closed, -1=new

  useEffect(() => { setEvents(parseEventsRaw(value)); }, [value]);

  const commit = (updated: CalendarEventData[]) => {
    setEvents(updated);
    onChange(serializeEvents(updated));
  };

  const handleSave = (evt: CalendarEventData) => {
    if (modalIdx === -1) {
      commit([...events, evt]);
    } else if (modalIdx !== null) {
      const updated = [...events];
      updated[modalIdx] = evt;
      commit(updated);
    }
    setModalIdx(null);
  };

  const handleDelete = (idx: number) => {
    commit(events.filter((_, i) => i !== idx));
  };

  const handleMoveUp = (idx: number) => {
    if (idx <= 0) return;
    const updated = [...events];
    [updated[idx - 1], updated[idx]] = [updated[idx], updated[idx - 1]];
    commit(updated);
  };

  const handleMoveDown = (idx: number) => {
    if (idx >= events.length - 1) return;
    const updated = [...events];
    [updated[idx], updated[idx + 1]] = [updated[idx + 1], updated[idx]];
    commit(updated);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <label style={evtStyles.label}>Events ({events.length})</label>
      {events.length === 0 && (
        <div style={{ fontSize: "11px", color: "#999", padding: "8px 0" }}>No events yet.</div>
      )}
      {events.map((evt, idx) => (
        <div key={idx} style={evtStyles.eventRow}>
          <div style={evtStyles.eventInfo}>
            <div style={evtStyles.eventTitle}>{evt.title || "Untitled"}</div>
            <div style={evtStyles.eventDate}>{formatEventDate(evt)}{evt.time ? ` · ${evt.time}` : ""}</div>
          </div>
          <div style={evtStyles.eventActions}>
            {idx > 0 && (
              <button onClick={() => handleMoveUp(idx)} style={evtStyles.iconBtn} title="Move up">&#9650;</button>
            )}
            {idx < events.length - 1 && (
              <button onClick={() => handleMoveDown(idx)} style={evtStyles.iconBtn} title="Move down">&#9660;</button>
            )}
            <button onClick={() => setModalIdx(idx)} style={evtStyles.iconBtn} title="Edit">&#9998;</button>
            <button onClick={() => handleDelete(idx)} style={{ ...evtStyles.iconBtn, color: "#dc2626" }} title="Delete">&#10005;</button>
          </div>
        </div>
      ))}
      <button onClick={() => setModalIdx(-1)} style={evtStyles.addBtn}>+ Add Event</button>
      {modalIdx !== null && (
        <EventFormModal
          initial={modalIdx >= 0 ? events[modalIdx] : undefined}
          onSave={handleSave}
          onCancel={() => setModalIdx(null)}
          siteId={siteId}
        />
      )}
    </div>
  );
}

function EventFormModal({ initial, onSave, onCancel, siteId }: {
  initial?: CalendarEventData;
  onSave: (evt: CalendarEventData) => void;
  onCancel: () => void;
  siteId: string;
}) {
  const [form, setForm] = useState<CalendarEventData>(initial ?? {
    title: "", startDate: "", endDate: "", time: "", location: "", description: "", imageUrl: "",
  });

  const set = (key: keyof CalendarEventData, val: string) => setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.startDate) return;
    onSave(form);
  };

  return (
    <div style={evtStyles.overlay} onClick={onCancel}>
      <div style={evtStyles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={evtStyles.modalHeader}>
          <span style={{ fontWeight: 600, fontSize: "14px" }}>{initial ? "Edit Event" : "Add Event"}</span>
          <button onClick={onCancel} style={evtStyles.closeBtn}>&#10005;</button>
        </div>
        <form onSubmit={handleSubmit} style={evtStyles.form}>
          <div style={evtStyles.formField}>
            <label style={evtStyles.formLabel}>Title *</label>
            <input style={evtStyles.formInput} value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Event title" autoFocus />
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <div style={{ ...evtStyles.formField, flex: 1 }}>
              <label style={evtStyles.formLabel}>Start Date *</label>
              <input style={evtStyles.formInput} type="date" value={form.startDate} onChange={(e) => set("startDate", e.target.value)} />
            </div>
            <div style={{ ...evtStyles.formField, flex: 1 }}>
              <label style={evtStyles.formLabel}>End Date</label>
              <input style={evtStyles.formInput} type="date" value={form.endDate} onChange={(e) => set("endDate", e.target.value)} />
            </div>
          </div>
          <div style={evtStyles.formField}>
            <label style={evtStyles.formLabel}>Time</label>
            <input style={evtStyles.formInput} value={form.time} onChange={(e) => set("time", e.target.value)} placeholder="e.g. 10:00 AM - 2:00 PM" />
          </div>
          <div style={evtStyles.formField}>
            <label style={evtStyles.formLabel}>Location</label>
            <input style={evtStyles.formInput} value={form.location} onChange={(e) => set("location", e.target.value)} placeholder="e.g. City Hall, Room 301" />
          </div>
          <div style={evtStyles.formField}>
            <label style={evtStyles.formLabel}>Description</label>
            <textarea style={{ ...evtStyles.formInput, minHeight: "60px", resize: "vertical" }} value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="Brief description of the event..." />
          </div>
          <ImagePicker
            label="Image URL"
            value={form.imageUrl}
            onChange={(v) => set("imageUrl", v)}
            siteId={siteId}
          />
          <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end", marginTop: "4px" }}>
            <button type="button" onClick={onCancel} style={evtStyles.cancelBtn}>Cancel</button>
            <button type="submit" style={evtStyles.saveBtn} disabled={!form.title.trim() || !form.startDate}>
              {initial ? "Save Changes" : "Add Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Image Slider Item Manager ─────────────────────────────────────── */

interface SliderItemData {
  imageUrl: string;
  alt: string;
  caption: string;
}

function parseSliderItems(raw: string): SliderItemData[] {
  if (!raw.trim()) return [];
  return raw.split("\n").filter(Boolean).map((line) => {
    const [imageUrl = "", alt = "", caption = ""] = line.split("|");
    return { imageUrl: imageUrl.trim(), alt: alt.trim(), caption: caption.trim() };
  });
}

function serializeSliderItems(items: SliderItemData[]): string {
  return items.map((it) => `${it.imageUrl}|${it.alt}|${it.caption}`).join("\n");
}

function ImageSliderItemManager({ value, onChange, siteId }: { value: string; onChange: (v: string) => void; siteId: string }) {
  const [items, setItems] = useState<SliderItemData[]>(() => parseSliderItems(value));
  const [modalIdx, setModalIdx] = useState<number | null>(null);

  useEffect(() => { setItems(parseSliderItems(value)); }, [value]);

  const commit = (updated: SliderItemData[]) => {
    setItems(updated);
    onChange(serializeSliderItems(updated));
  };

  const handleSave = (item: SliderItemData) => {
    if (modalIdx === -1) {
      commit([...items, item]);
    } else if (modalIdx !== null) {
      const updated = [...items];
      updated[modalIdx] = item;
      commit(updated);
    }
    setModalIdx(null);
  };

  const handleDelete = (idx: number) => {
    commit(items.filter((_, i) => i !== idx));
  };

  const handleMoveUp = (idx: number) => {
    if (idx <= 0) return;
    const updated = [...items];
    [updated[idx - 1], updated[idx]] = [updated[idx], updated[idx - 1]];
    commit(updated);
  };

  const handleMoveDown = (idx: number) => {
    if (idx >= items.length - 1) return;
    const updated = [...items];
    [updated[idx], updated[idx + 1]] = [updated[idx + 1], updated[idx]];
    commit(updated);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <label style={evtStyles.label}>Slides ({items.length})</label>
      {items.length === 0 && (
        <div style={{ fontSize: "11px", color: "#999", padding: "8px 0" }}>No slides yet.</div>
      )}
      {items.map((item, idx) => (
        <div key={idx} style={evtStyles.eventRow}>
          {item.imageUrl && (
            <img
              src={item.imageUrl}
              alt={item.alt}
              style={{ width: "48px", height: "28px", objectFit: "cover", borderRadius: "4px", flexShrink: 0, background: "#f3f4f6" }}
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
          )}
          <div style={evtStyles.eventInfo}>
            <div style={evtStyles.eventTitle}>{item.caption || item.alt || "Untitled slide"}</div>
            <div style={evtStyles.eventDate}>{item.imageUrl ? item.imageUrl.slice(0, 35) + (item.imageUrl.length > 35 ? "..." : "") : "No image"}</div>
          </div>
          <div style={evtStyles.eventActions}>
            {idx > 0 && (
              <button onClick={() => handleMoveUp(idx)} style={evtStyles.iconBtn} title="Move up">&#9650;</button>
            )}
            {idx < items.length - 1 && (
              <button onClick={() => handleMoveDown(idx)} style={evtStyles.iconBtn} title="Move down">&#9660;</button>
            )}
            <button onClick={() => setModalIdx(idx)} style={evtStyles.iconBtn} title="Edit">&#9998;</button>
            <button onClick={() => handleDelete(idx)} style={{ ...evtStyles.iconBtn, color: "#dc2626" }} title="Delete">&#10005;</button>
          </div>
        </div>
      ))}
      <button onClick={() => setModalIdx(-1)} style={evtStyles.addBtn}>+ Add Slide</button>
      {modalIdx !== null && (
        <SliderItemFormModal
          initial={modalIdx >= 0 ? items[modalIdx] : undefined}
          onSave={handleSave}
          onCancel={() => setModalIdx(null)}
          siteId={siteId}
        />
      )}
    </div>
  );
}

function SliderItemFormModal({ initial, onSave, onCancel, siteId }: {
  initial?: SliderItemData;
  onSave: (item: SliderItemData) => void;
  onCancel: () => void;
  siteId: string;
}) {
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [alt, setAlt] = useState(initial?.alt ?? "");
  const [caption, setCaption] = useState(initial?.caption ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl.trim()) return;
    onSave({ imageUrl: imageUrl.trim(), alt: alt.trim(), caption: caption.trim() });
  };

  return (
    <div style={evtStyles.overlay} onClick={onCancel}>
      <div style={{ ...evtStyles.modal, width: "400px" }} onClick={(e) => e.stopPropagation()}>
        <div style={evtStyles.modalHeader}>
          <span style={{ fontWeight: 600, fontSize: "14px" }}>{initial ? "Edit Slide" : "Add Slide"}</span>
          <button onClick={onCancel} style={evtStyles.closeBtn}>&#10005;</button>
        </div>
        <form onSubmit={handleSubmit} style={evtStyles.form}>
          <ImagePicker
            label="Slide Image *"
            value={imageUrl}
            onChange={(v) => setImageUrl(v)}
            siteId={siteId}
          />
          <div style={evtStyles.formField}>
            <label style={evtStyles.formLabel}>Alt Text</label>
            <input style={evtStyles.formInput} value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="e.g. Hero banner" />
          </div>
          <div style={evtStyles.formField}>
            <label style={evtStyles.formLabel}>Caption Overlay</label>
            <input style={evtStyles.formInput} value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="e.g. Welcome to Our Site" />
          </div>
          <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end", marginTop: "4px" }}>
            <button type="button" onClick={onCancel} style={evtStyles.cancelBtn}>Cancel</button>
            <button type="submit" style={evtStyles.saveBtn} disabled={!imageUrl.trim()}>
              {initial ? "Save Changes" : "Add Slide"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Navbar Link Manager ──────────────────────────────────────────── */

interface NavLinkData {
  label: string;
  href: string;
  submenu: string; // stored as "sublabel>subhref,sublabel>subhref"
}

function parseNavLinks(raw: string): NavLinkData[] {
  if (!raw.trim()) return [];
  return raw.split("\n").filter(Boolean).map((line) => {
    const [label = "", href = "", submenu = ""] = line.split("|");
    return { label: label.trim(), href: href.trim(), submenu: submenu.trim() };
  });
}

function serializeNavLinks(links: NavLinkData[]): string {
  return links.map((l) => {
    const parts = [l.label, l.href];
    if (l.submenu.trim()) parts.push(l.submenu.trim());
    return parts.join("|");
  }).join("\n");
}

function NavLinkManager({ value, onChange, sitePages }: { value: string; onChange: (v: string) => void; sitePages: PageResponse[] }) {
  const [links, setLinks] = useState<NavLinkData[]>(() => parseNavLinks(value));
  const [modalIdx, setModalIdx] = useState<number | null>(null);

  useEffect(() => { setLinks(parseNavLinks(value)); }, [value]);

  const commit = (updated: NavLinkData[]) => {
    setLinks(updated);
    onChange(serializeNavLinks(updated));
  };

  const handleSave = (link: NavLinkData) => {
    if (modalIdx === -1) {
      commit([...links, link]);
    } else if (modalIdx !== null) {
      const updated = [...links];
      updated[modalIdx] = link;
      commit(updated);
    }
    setModalIdx(null);
  };

  const handleDelete = (idx: number) => {
    commit(links.filter((_, i) => i !== idx));
  };

  const handleMoveUp = (idx: number) => {
    if (idx <= 0) return;
    const updated = [...links];
    [updated[idx - 1], updated[idx]] = [updated[idx], updated[idx - 1]];
    commit(updated);
  };

  const handleMoveDown = (idx: number) => {
    if (idx >= links.length - 1) return;
    const updated = [...links];
    [updated[idx], updated[idx + 1]] = [updated[idx + 1], updated[idx]];
    commit(updated);
  };

  // Find page title for a slug-based href
  const getPageLabel = (href: string): string | null => {
    const slug = href.startsWith("/") ? href.slice(1) : href;
    const page = sitePages.find((p) => p.slug === slug);
    return page ? page.title : null;
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <label style={evtStyles.label}>Links ({links.length})</label>
      {links.length === 0 && (
        <div style={{ fontSize: "11px", color: "#999", padding: "8px 0" }}>No links yet.</div>
      )}
      {links.map((link, idx) => {
        const pageName = getPageLabel(link.href);
        return (
          <div key={idx} style={evtStyles.eventRow}>
            <div style={evtStyles.eventInfo}>
              <div style={evtStyles.eventTitle}>{link.label || "Untitled"}</div>
              <div style={evtStyles.eventDate}>
                {pageName
                  ? <><span style={{ color: "#2563eb" }}>{pageName}</span> ({link.href})</>
                  : (link.href || "/")
                }
                {link.submenu ? ` · ${link.submenu.split(",").length} submenu items` : ""}
              </div>
            </div>
            <div style={evtStyles.eventActions}>
              {idx > 0 && (
                <button onClick={() => handleMoveUp(idx)} style={evtStyles.iconBtn} title="Move up">&#9650;</button>
              )}
              {idx < links.length - 1 && (
                <button onClick={() => handleMoveDown(idx)} style={evtStyles.iconBtn} title="Move down">&#9660;</button>
              )}
              <button onClick={() => setModalIdx(idx)} style={evtStyles.iconBtn} title="Edit">&#9998;</button>
              <button onClick={() => handleDelete(idx)} style={{ ...evtStyles.iconBtn, color: "#dc2626" }} title="Delete">&#10005;</button>
            </div>
          </div>
        );
      })}
      <button onClick={() => setModalIdx(-1)} style={evtStyles.addBtn}>+ Add Link</button>
      {modalIdx !== null && (
        <NavLinkFormModal
          initial={modalIdx >= 0 ? links[modalIdx] : undefined}
          onSave={handleSave}
          onCancel={() => setModalIdx(null)}
          sitePages={sitePages}
        />
      )}
    </div>
  );
}

/* ── Reusable page-link picker ──────────────────────────────────── */

function PageLinkPicker({ label: fieldLabel, href, onChange, onLabelHint, sitePages }: {
  label: string;
  href: string;
  onChange: (href: string) => void;
  onLabelHint?: (title: string) => void;
  sitePages: PageResponse[];
}) {
  const slug = href.startsWith("/") ? href.slice(1) : href;
  const isKnownPage = sitePages.some((p) => p.slug === slug);
  const [mode, setMode] = useState<"page" | "custom">(isKnownPage || !href ? "page" : "custom");

  const handlePageSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    onChange(`/${val}`);
    if (onLabelHint) {
      const page = sitePages.find((p) => p.slug === val);
      if (page) onLabelHint(page.title);
    }
  };

  return (
    <div style={evtStyles.formField}>
      <label style={evtStyles.formLabel}>{fieldLabel}</label>
      <div style={{ display: "flex", gap: "4px", marginBottom: "4px" }}>
        <button
          type="button"
          onClick={() => setMode("page")}
          style={{ ...navLinkModeBtn, ...(mode === "page" ? navLinkModeBtnActive : {}) }}
        >
          Site Page
        </button>
        <button
          type="button"
          onClick={() => setMode("custom")}
          style={{ ...navLinkModeBtn, ...(mode === "custom" ? navLinkModeBtnActive : {}) }}
        >
          Custom URL
        </button>
      </div>
      {mode === "page" ? (
        <select
          style={evtStyles.formInput}
          value={isKnownPage ? slug : ""}
          onChange={handlePageSelect}
        >
          <option value="" disabled>-- Select a page --</option>
          {sitePages.map((page) => (
            <option key={page._id} value={page.slug}>
              {page.title} (/{page.slug})
            </option>
          ))}
        </select>
      ) : (
        <input
          style={evtStyles.formInput}
          value={href}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g. /services, #section, or https://..."
        />
      )}
    </div>
  );
}

/* ── Submenu item type + helpers ───────────────────────────────── */

interface SubMenuItem {
  label: string;
  href: string;
}

function parseSubmenuItems(raw: string): SubMenuItem[] {
  if (!raw.trim()) return [];
  return raw.split(",").filter(Boolean).map((pair) => {
    const [lbl = "", url = ""] = pair.split(">");
    return { label: lbl.trim(), href: url.trim() };
  });
}

function serializeSubmenuItems(items: SubMenuItem[]): string {
  return items.map((it) => `${it.label}>${it.href}`).join(",");
}

function NavLinkFormModal({ initial, onSave, onCancel, sitePages }: {
  initial?: NavLinkData;
  onSave: (link: NavLinkData) => void;
  onCancel: () => void;
  sitePages: PageResponse[];
}) {
  const [label, setLabel] = useState(initial?.label ?? "");
  const [href, setHref] = useState(initial?.href ?? "/");
  const [subItems, setSubItems] = useState<SubMenuItem[]>(() => parseSubmenuItems(initial?.submenu ?? ""));
  const [editSubIdx, setEditSubIdx] = useState<number | null>(null); // null=closed, -1=new

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    const submenu = serializeSubmenuItems(subItems);
    onSave({ label: label.trim(), href: href.trim() || "/", submenu });
  };

  const handleSubSave = (item: SubMenuItem) => {
    if (editSubIdx === -1) {
      setSubItems([...subItems, item]);
    } else if (editSubIdx !== null) {
      const updated = [...subItems];
      updated[editSubIdx] = item;
      setSubItems(updated);
    }
    setEditSubIdx(null);
  };

  const handleSubDelete = (idx: number) => {
    setSubItems(subItems.filter((_, i) => i !== idx));
  };

  const handleSubMoveUp = (idx: number) => {
    if (idx <= 0) return;
    const updated = [...subItems];
    [updated[idx - 1], updated[idx]] = [updated[idx], updated[idx - 1]];
    setSubItems(updated);
  };

  const handleSubMoveDown = (idx: number) => {
    if (idx >= subItems.length - 1) return;
    const updated = [...subItems];
    [updated[idx], updated[idx + 1]] = [updated[idx + 1], updated[idx]];
    setSubItems(updated);
  };

  // Find page title for display
  const getPageTitle = (h: string): string | null => {
    const s = h.startsWith("/") ? h.slice(1) : h;
    const page = sitePages.find((p) => p.slug === s);
    return page ? page.title : null;
  };

  return (
    <div style={evtStyles.overlay} onClick={onCancel}>
      <div style={{ ...evtStyles.modal, width: "440px" }} onClick={(e) => e.stopPropagation()}>
        <div style={evtStyles.modalHeader}>
          <span style={{ fontWeight: 600, fontSize: "14px" }}>{initial ? "Edit Link" : "Add Link"}</span>
          <button onClick={onCancel} style={evtStyles.closeBtn}>&#10005;</button>
        </div>
        <form onSubmit={handleSubmit} style={evtStyles.form}>
          <div style={evtStyles.formField}>
            <label style={evtStyles.formLabel}>Label *</label>
            <input style={evtStyles.formInput} value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Services" autoFocus />
          </div>

          <PageLinkPicker
            label="Link To"
            href={href}
            onChange={setHref}
            onLabelHint={(title) => { if (!label.trim()) setLabel(title); }}
            sitePages={sitePages}
          />

          {/* Submenu items manager */}
          <div style={evtStyles.formField}>
            <label style={evtStyles.formLabel}>Submenu Items ({subItems.length})</label>
            {subItems.length === 0 && (
              <div style={{ fontSize: "11px", color: "#999", padding: "4px 0" }}>No submenu items.</div>
            )}
            {subItems.map((item, idx) => {
              const pageName = getPageTitle(item.href);
              return (
                <div key={idx} style={{ ...evtStyles.eventRow, padding: "4px 6px" }}>
                  <div style={evtStyles.eventInfo}>
                    <div style={evtStyles.eventTitle}>{item.label || "Untitled"}</div>
                    <div style={evtStyles.eventDate}>
                      {pageName
                        ? <><span style={{ color: "#2563eb" }}>{pageName}</span></>
                        : (item.href || "/")}
                    </div>
                  </div>
                  <div style={evtStyles.eventActions}>
                    {idx > 0 && (
                      <button type="button" onClick={() => handleSubMoveUp(idx)} style={evtStyles.iconBtn} title="Move up">&#9650;</button>
                    )}
                    {idx < subItems.length - 1 && (
                      <button type="button" onClick={() => handleSubMoveDown(idx)} style={evtStyles.iconBtn} title="Move down">&#9660;</button>
                    )}
                    <button type="button" onClick={() => setEditSubIdx(idx)} style={evtStyles.iconBtn} title="Edit">&#9998;</button>
                    <button type="button" onClick={() => handleSubDelete(idx)} style={{ ...evtStyles.iconBtn, color: "#dc2626" }} title="Delete">&#10005;</button>
                  </div>
                </div>
              );
            })}
            <button type="button" onClick={() => setEditSubIdx(-1)} style={{ ...evtStyles.addBtn, fontSize: "11px", padding: "4px 0" }}>+ Add Submenu Item</button>
          </div>

          <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end", marginTop: "4px" }}>
            <button type="button" onClick={onCancel} style={evtStyles.cancelBtn}>Cancel</button>
            <button type="submit" style={evtStyles.saveBtn} disabled={!label.trim()}>
              {initial ? "Save Changes" : "Add Link"}
            </button>
          </div>
        </form>
      </div>

      {/* Submenu item edit modal */}
      {editSubIdx !== null && (
        <SubMenuItemModal
          initial={editSubIdx >= 0 ? subItems[editSubIdx] : undefined}
          onSave={handleSubSave}
          onCancel={() => setEditSubIdx(null)}
          sitePages={sitePages}
        />
      )}
    </div>
  );
}

function SubMenuItemModal({ initial, onSave, onCancel, sitePages }: {
  initial?: SubMenuItem;
  onSave: (item: SubMenuItem) => void;
  onCancel: () => void;
  sitePages: PageResponse[];
}) {
  const [subLabel, setSubLabel] = useState(initial?.label ?? "");
  const [subHref, setSubHref] = useState(initial?.href ?? "/");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subLabel.trim()) return;
    onSave({ label: subLabel.trim(), href: subHref.trim() || "/" });
  };

  return (
    <div
      style={{ ...evtStyles.overlay, zIndex: 10001 }}
      onClick={(e) => { e.stopPropagation(); onCancel(); }}
    >
      <div style={{ ...evtStyles.modal, width: "380px" }} onClick={(e) => e.stopPropagation()}>
        <div style={evtStyles.modalHeader}>
          <span style={{ fontWeight: 600, fontSize: "14px" }}>{initial ? "Edit Submenu Item" : "Add Submenu Item"}</span>
          <button onClick={onCancel} style={evtStyles.closeBtn}>&#10005;</button>
        </div>
        <form onSubmit={handleSubmit} style={evtStyles.form}>
          <div style={evtStyles.formField}>
            <label style={evtStyles.formLabel}>Label *</label>
            <input style={evtStyles.formInput} value={subLabel} onChange={(e) => setSubLabel(e.target.value)} placeholder="e.g. Web Design" autoFocus />
          </div>
          <PageLinkPicker
            label="Link To"
            href={subHref}
            onChange={setSubHref}
            onLabelHint={(title) => { if (!subLabel.trim()) setSubLabel(title); }}
            sitePages={sitePages}
          />
          <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end", marginTop: "4px" }}>
            <button type="button" onClick={onCancel} style={evtStyles.cancelBtn}>Cancel</button>
            <button type="submit" style={evtStyles.saveBtn} disabled={!subLabel.trim()}>
              {initial ? "Save" : "Add"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Title+Content Manager (Accordion / Tabs) ─────────────────────── */

interface TitleContentItem {
  title: string;
  content: string;
}

function parseTitleContentItems(raw: string): TitleContentItem[] {
  if (!raw.trim()) return [];
  return raw.split("\n").filter(Boolean).map((line) => {
    const [title = "", ...rest] = line.split("|");
    return { title: title.trim(), content: rest.join("|").trim() };
  });
}

function serializeTitleContentItems(items: TitleContentItem[]): string {
  return items.map((it) => `${it.title}|${it.content}`).join("\n");
}

function TitleContentManager({ label, titleLabel, contentLabel, value, onChange }: {
  label: string;
  titleLabel: string;
  contentLabel: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [items, setItems] = useState<TitleContentItem[]>(() => parseTitleContentItems(value));
  const [modalIdx, setModalIdx] = useState<number | null>(null);

  useEffect(() => { setItems(parseTitleContentItems(value)); }, [value]);

  const commit = (updated: TitleContentItem[]) => {
    setItems(updated);
    onChange(serializeTitleContentItems(updated));
  };

  const handleSave = (item: TitleContentItem) => {
    if (modalIdx === -1) {
      commit([...items, item]);
    } else if (modalIdx !== null) {
      const updated = [...items];
      updated[modalIdx] = item;
      commit(updated);
    }
    setModalIdx(null);
  };

  const handleDelete = (idx: number) => {
    commit(items.filter((_, i) => i !== idx));
  };

  const handleMoveUp = (idx: number) => {
    if (idx <= 0) return;
    const updated = [...items];
    [updated[idx - 1], updated[idx]] = [updated[idx], updated[idx - 1]];
    commit(updated);
  };

  const handleMoveDown = (idx: number) => {
    if (idx >= items.length - 1) return;
    const updated = [...items];
    [updated[idx], updated[idx + 1]] = [updated[idx + 1], updated[idx]];
    commit(updated);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <label style={evtStyles.label}>{label} ({items.length})</label>
      {items.length === 0 && (
        <div style={{ fontSize: "11px", color: "#999", padding: "8px 0" }}>No items yet.</div>
      )}
      {items.map((item, idx) => (
        <div key={idx} style={evtStyles.eventRow}>
          <div style={evtStyles.eventInfo}>
            <div style={evtStyles.eventTitle}>{item.title || "Untitled"}</div>
            <div style={evtStyles.eventDate}>
              {item.content ? (item.content.length > 50 ? item.content.slice(0, 50) + "..." : item.content) : "No content"}
            </div>
          </div>
          <div style={evtStyles.eventActions}>
            {idx > 0 && (
              <button onClick={() => handleMoveUp(idx)} style={evtStyles.iconBtn} title="Move up">&#9650;</button>
            )}
            {idx < items.length - 1 && (
              <button onClick={() => handleMoveDown(idx)} style={evtStyles.iconBtn} title="Move down">&#9660;</button>
            )}
            <button onClick={() => setModalIdx(idx)} style={evtStyles.iconBtn} title="Edit">&#9998;</button>
            <button onClick={() => handleDelete(idx)} style={{ ...evtStyles.iconBtn, color: "#dc2626" }} title="Delete">&#10005;</button>
          </div>
        </div>
      ))}
      <button onClick={() => setModalIdx(-1)} style={evtStyles.addBtn}>+ Add Item</button>
      {modalIdx !== null && (
        <TitleContentFormModal
          titleLabel={titleLabel}
          contentLabel={contentLabel}
          initial={modalIdx >= 0 ? items[modalIdx] : undefined}
          onSave={handleSave}
          onCancel={() => setModalIdx(null)}
        />
      )}
    </div>
  );
}

function TitleContentFormModal({ titleLabel, contentLabel, initial, onSave, onCancel }: {
  titleLabel: string;
  contentLabel: string;
  initial?: TitleContentItem;
  onSave: (item: TitleContentItem) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [content, setContent] = useState(initial?.content ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({ title: title.trim(), content: content.trim() });
  };

  return (
    <div style={evtStyles.overlay} onClick={onCancel}>
      <div style={{ ...evtStyles.modal, width: "420px" }} onClick={(e) => e.stopPropagation()}>
        <div style={evtStyles.modalHeader}>
          <span style={{ fontWeight: 600, fontSize: "14px" }}>{initial ? "Edit Item" : "Add Item"}</span>
          <button onClick={onCancel} style={evtStyles.closeBtn}>&#10005;</button>
        </div>
        <form onSubmit={handleSubmit} style={evtStyles.form}>
          <div style={evtStyles.formField}>
            <label style={evtStyles.formLabel}>{titleLabel} *</label>
            <input
              style={evtStyles.formInput}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`Enter ${titleLabel.toLowerCase()}...`}
              autoFocus
            />
          </div>
          <div style={evtStyles.formField}>
            <label style={evtStyles.formLabel}>{contentLabel}</label>
            <textarea
              style={{ ...evtStyles.formInput, minHeight: "80px", resize: "vertical" }}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`Enter ${contentLabel.toLowerCase()}...`}
            />
          </div>
          <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end", marginTop: "4px" }}>
            <button type="button" onClick={onCancel} style={evtStyles.cancelBtn}>Cancel</button>
            <button type="submit" style={evtStyles.saveBtn} disabled={!title.trim()}>
              {initial ? "Save Changes" : "Add Item"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Simple List Manager (List items / PricingCard features) ───────── */

function SimpleListManager({ label, placeholder, value, onChange }: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [items, setItems] = useState<string[]>(() => value.split("\n").filter(Boolean));
  const [newItem, setNewItem] = useState("");
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const [editVal, setEditVal] = useState("");

  useEffect(() => { setItems(value.split("\n").filter(Boolean)); }, [value]);

  const commit = (updated: string[]) => {
    setItems(updated);
    onChange(updated.join("\n"));
  };

  const handleAdd = () => {
    if (!newItem.trim()) return;
    commit([...items, newItem.trim()]);
    setNewItem("");
  };

  const handleStartEdit = (idx: number) => {
    setEditIdx(idx);
    setEditVal(items[idx]);
  };

  const handleFinishEdit = () => {
    if (editIdx === null) return;
    if (!editVal.trim()) {
      // Delete if emptied
      commit(items.filter((_, i) => i !== editIdx));
    } else {
      const updated = [...items];
      updated[editIdx] = editVal.trim();
      commit(updated);
    }
    setEditIdx(null);
    setEditVal("");
  };

  const handleDelete = (idx: number) => {
    commit(items.filter((_, i) => i !== idx));
  };

  const handleMoveUp = (idx: number) => {
    if (idx <= 0) return;
    const updated = [...items];
    [updated[idx - 1], updated[idx]] = [updated[idx], updated[idx - 1]];
    commit(updated);
  };

  const handleMoveDown = (idx: number) => {
    if (idx >= items.length - 1) return;
    const updated = [...items];
    [updated[idx], updated[idx + 1]] = [updated[idx + 1], updated[idx]];
    commit(updated);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <label style={evtStyles.label}>{label} ({items.length})</label>
      {items.length === 0 && (
        <div style={{ fontSize: "11px", color: "#999", padding: "4px 0" }}>No items yet.</div>
      )}
      {items.map((item, idx) => (
        <div key={idx} style={evtStyles.eventRow}>
          {editIdx === idx ? (
            <input
              autoFocus
              style={{ ...evtStyles.formInput, flex: 1, padding: "4px 8px", fontSize: "12px" }}
              value={editVal}
              onChange={(e) => setEditVal(e.target.value)}
              onBlur={handleFinishEdit}
              onKeyDown={(e) => { if (e.key === "Enter") handleFinishEdit(); if (e.key === "Escape") { setEditIdx(null); setEditVal(""); } }}
            />
          ) : (
            <div style={{ ...evtStyles.eventInfo, cursor: "pointer" }} onClick={() => handleStartEdit(idx)}>
              <div style={evtStyles.eventTitle}>{item}</div>
            </div>
          )}
          <div style={evtStyles.eventActions}>
            {idx > 0 && (
              <button onClick={() => handleMoveUp(idx)} style={evtStyles.iconBtn} title="Move up">&#9650;</button>
            )}
            {idx < items.length - 1 && (
              <button onClick={() => handleMoveDown(idx)} style={evtStyles.iconBtn} title="Move down">&#9660;</button>
            )}
            <button onClick={() => handleStartEdit(idx)} style={evtStyles.iconBtn} title="Edit">&#9998;</button>
            <button onClick={() => handleDelete(idx)} style={{ ...evtStyles.iconBtn, color: "#dc2626" }} title="Delete">&#10005;</button>
          </div>
        </div>
      ))}
      <div style={{ display: "flex", gap: "4px" }}>
        <input
          style={{ ...evtStyles.formInput, flex: 1, padding: "6px 8px", fontSize: "12px" }}
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAdd(); } }}
          placeholder={placeholder}
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={!newItem.trim()}
          style={{
            ...evtStyles.saveBtn,
            padding: "6px 12px", fontSize: "11px",
            opacity: newItem.trim() ? 1 : 0.5,
          }}
        >
          Add
        </button>
      </div>
    </div>
  );
}

/* ── Social Link Manager ───────────────────────────────────────────── */

const SOCIAL_PLATFORMS: { pattern: RegExp; label: string; icon: string }[] = [
  { pattern: /facebook\.com/i, label: "Facebook", icon: "\uD83D\uDCD8" },
  { pattern: /twitter\.com|x\.com/i, label: "X / Twitter", icon: "\uD83D\uDC26" },
  { pattern: /instagram\.com/i, label: "Instagram", icon: "\uD83D\uDCF7" },
  { pattern: /linkedin\.com/i, label: "LinkedIn", icon: "\uD83D\uDCBC" },
  { pattern: /youtube\.com|youtu\.be/i, label: "YouTube", icon: "\uD83C\uDFAC" },
  { pattern: /tiktok\.com/i, label: "TikTok", icon: "\uD83C\uDFB5" },
  { pattern: /github\.com/i, label: "GitHub", icon: "\uD83D\uDCBB" },
  { pattern: /pinterest\.com/i, label: "Pinterest", icon: "\uD83D\uDCCC" },
  { pattern: /reddit\.com/i, label: "Reddit", icon: "\uD83D\uDDE8\uFE0F" },
  { pattern: /discord\.(com|gg)/i, label: "Discord", icon: "\uD83D\uDCAC" },
  { pattern: /twitch\.tv/i, label: "Twitch", icon: "\uD83C\uDFAE" },
  { pattern: /snapchat\.com/i, label: "Snapchat", icon: "\uD83D\uDC7B" },
  { pattern: /whatsapp\.com/i, label: "WhatsApp", icon: "\uD83D\uDCAC" },
  { pattern: /telegram\.(org|me)/i, label: "Telegram", icon: "\u2708\uFE0F" },
];

function detectPlatform(url: string): { label: string; icon: string } {
  for (const p of SOCIAL_PLATFORMS) {
    if (p.pattern.test(url)) return { label: p.label, icon: p.icon };
  }
  return { label: "Website", icon: "\uD83C\uDF10" };
}

function SocialLinkManager({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [links, setLinks] = useState<string[]>(() => value.split("\n").filter(Boolean));
  const [modalIdx, setModalIdx] = useState<number | null>(null);

  useEffect(() => { setLinks(value.split("\n").filter(Boolean)); }, [value]);

  const commit = (updated: string[]) => {
    setLinks(updated);
    onChange(updated.join("\n"));
  };

  const handleSave = (url: string) => {
    if (modalIdx === -1) {
      commit([...links, url]);
    } else if (modalIdx !== null) {
      const updated = [...links];
      updated[modalIdx] = url;
      commit(updated);
    }
    setModalIdx(null);
  };

  const handleDelete = (idx: number) => {
    commit(links.filter((_, i) => i !== idx));
  };

  const handleMoveUp = (idx: number) => {
    if (idx <= 0) return;
    const updated = [...links];
    [updated[idx - 1], updated[idx]] = [updated[idx], updated[idx - 1]];
    commit(updated);
  };

  const handleMoveDown = (idx: number) => {
    if (idx >= links.length - 1) return;
    const updated = [...links];
    [updated[idx], updated[idx + 1]] = [updated[idx + 1], updated[idx]];
    commit(updated);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <label style={evtStyles.label}>Links ({links.length})</label>
      {links.length === 0 && (
        <div style={{ fontSize: "11px", color: "#999", padding: "8px 0" }}>No social links yet.</div>
      )}
      {links.map((url, idx) => {
        const platform = detectPlatform(url);
        return (
          <div key={idx} style={evtStyles.eventRow}>
            <span style={{ fontSize: "16px", flexShrink: 0 }}>{platform.icon}</span>
            <div style={evtStyles.eventInfo}>
              <div style={evtStyles.eventTitle}>{platform.label}</div>
              <div style={evtStyles.eventDate}>
                {url.length > 40 ? url.slice(0, 40) + "..." : url}
              </div>
            </div>
            <div style={evtStyles.eventActions}>
              {idx > 0 && (
                <button onClick={() => handleMoveUp(idx)} style={evtStyles.iconBtn} title="Move up">&#9650;</button>
              )}
              {idx < links.length - 1 && (
                <button onClick={() => handleMoveDown(idx)} style={evtStyles.iconBtn} title="Move down">&#9660;</button>
              )}
              <button onClick={() => setModalIdx(idx)} style={evtStyles.iconBtn} title="Edit">&#9998;</button>
              <button onClick={() => handleDelete(idx)} style={{ ...evtStyles.iconBtn, color: "#dc2626" }} title="Delete">&#10005;</button>
            </div>
          </div>
        );
      })}
      <button onClick={() => setModalIdx(-1)} style={evtStyles.addBtn}>+ Add Social Link</button>
      {modalIdx !== null && (
        <SocialLinkFormModal
          initial={modalIdx >= 0 ? links[modalIdx] : undefined}
          onSave={handleSave}
          onCancel={() => setModalIdx(null)}
        />
      )}
    </div>
  );
}

function SocialLinkFormModal({ initial, onSave, onCancel }: {
  initial?: string;
  onSave: (url: string) => void;
  onCancel: () => void;
}) {
  const [url, setUrl] = useState(initial ?? "");
  const platform = url.trim() ? detectPlatform(url) : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    onSave(url.trim());
  };

  return (
    <div style={evtStyles.overlay} onClick={onCancel}>
      <div style={{ ...evtStyles.modal, width: "400px" }} onClick={(e) => e.stopPropagation()}>
        <div style={evtStyles.modalHeader}>
          <span style={{ fontWeight: 600, fontSize: "14px" }}>{initial ? "Edit Social Link" : "Add Social Link"}</span>
          <button onClick={onCancel} style={evtStyles.closeBtn}>&#10005;</button>
        </div>
        <form onSubmit={handleSubmit} style={evtStyles.form}>
          <div style={evtStyles.formField}>
            <label style={evtStyles.formLabel}>URL *</label>
            <input
              style={evtStyles.formInput}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="e.g. https://facebook.com/yourpage"
              autoFocus
            />
          </div>
          {platform && (
            <div style={{
              display: "flex", alignItems: "center", gap: "6px",
              padding: "6px 10px", background: "#f0f9ff", borderRadius: "6px",
              fontSize: "12px", color: "#0369a1",
            }}>
              <span style={{ fontSize: "16px" }}>{platform.icon}</span>
              Detected: <strong>{platform.label}</strong>
            </div>
          )}
          <div style={{
            fontSize: "10px", color: "#999", lineHeight: 1.4,
          }}>
            Supported: Facebook, X/Twitter, Instagram, LinkedIn, YouTube, TikTok, GitHub, Pinterest, Reddit, Discord, Twitch, Snapchat, WhatsApp, Telegram
          </div>
          <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end", marginTop: "4px" }}>
            <button type="button" onClick={onCancel} style={evtStyles.cancelBtn}>Cancel</button>
            <button type="submit" style={evtStyles.saveBtn} disabled={!url.trim()}>
              {initial ? "Save Changes" : "Add Link"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Table Manager ─────────────────────────────────────────────────── */

function TableManager({ headers, rows, onChangeHeaders, onChangeRows }: {
  headers: string;
  rows: string;
  onChangeHeaders: (v: string) => void;
  onChangeRows: (v: string) => void;
}) {
  const cols = headers.split("|").filter(Boolean);
  const rowList = rows.split("\n").filter(Boolean).map((r) => r.split("|"));
  const [editRowIdx, setEditRowIdx] = useState<number | null>(null);
  const [editColIdx, setEditColIdx] = useState<number | null>(null);

  // ── Column / header management ──
  const commitHeaders = (updated: string[]) => onChangeHeaders(updated.join("|"));

  const handleAddColumn = () => {
    const name = `Column ${cols.length + 1}`;
    commitHeaders([...cols, name]);
    // Add empty cell to every row
    const updatedRows = rowList.map((r) => [...r, ""]);
    onChangeRows(updatedRows.map((r) => r.join("|")).join("\n"));
  };

  const handleRenameCol = (idx: number, name: string) => {
    const updated = [...cols];
    updated[idx] = name;
    commitHeaders(updated);
  };

  const handleDeleteCol = (idx: number) => {
    const updated = cols.filter((_, i) => i !== idx);
    commitHeaders(updated);
    const updatedRows = rowList.map((r) => r.filter((_, i) => i !== idx));
    onChangeRows(updatedRows.map((r) => r.join("|")).join("\n"));
  };

  // ── Row management ──
  const commitRows = (updated: string[][]) => onChangeRows(updated.map((r) => r.join("|")).join("\n"));

  const handleAddRow = () => {
    setEditRowIdx(-1); // -1 = new
  };

  const handleSaveRow = (cells: string[]) => {
    if (editRowIdx === null) return;
    const updated = [...rowList];
    if (editRowIdx === -1) {
      updated.push(cells);
    } else {
      updated[editRowIdx] = cells;
    }
    commitRows(updated);
    setEditRowIdx(null);
  };

  const handleDeleteRow = (idx: number) => {
    commitRows(rowList.filter((_, i) => i !== idx));
  };

  const handleMoveRow = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= rowList.length) return;
    const updated = [...rowList];
    [updated[idx], updated[target]] = [updated[target], updated[idx]];
    commitRows(updated);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      {/* ── Columns ── */}
      <div>
        <label style={evtStyles.label}>Columns ({cols.length})</label>
        <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "4px" }}>
          {cols.map((col, idx) => (
            <div key={idx} style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              {editColIdx === idx ? (
                <input
                  autoFocus
                  style={{ ...evtStyles.formInput, flex: 1, padding: "4px 8px", fontSize: "12px" }}
                  defaultValue={col}
                  onBlur={(e) => { handleRenameCol(idx, e.target.value); setEditColIdx(null); }}
                  onKeyDown={(e) => { if (e.key === "Enter") { handleRenameCol(idx, (e.target as HTMLInputElement).value); setEditColIdx(null); } }}
                />
              ) : (
                <div
                  style={{
                    flex: 1, padding: "5px 8px", fontSize: "12px", fontWeight: 600,
                    background: "#f0f0f0", borderRadius: "4px", cursor: "pointer",
                    color: "#333", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                  }}
                  onClick={() => setEditColIdx(idx)}
                  title="Click to rename"
                >
                  {col}
                </div>
              )}
              <button onClick={() => handleDeleteCol(idx)} style={{ ...evtStyles.iconBtn, color: "#dc2626" }} title="Delete column">&#10005;</button>
            </div>
          ))}
          <button onClick={handleAddColumn} style={{ ...evtStyles.addBtn, fontSize: "11px", padding: "4px 0" }}>+ Add Column</button>
        </div>
      </div>

      {/* ── Rows ── */}
      <div>
        <label style={evtStyles.label}>Rows ({rowList.length})</label>
        <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "4px" }}>
          {rowList.length === 0 && (
            <div style={{ fontSize: "11px", color: "#999", padding: "4px 0" }}>No rows yet.</div>
          )}
          {rowList.map((row, idx) => (
            <div key={idx} style={evtStyles.eventRow}>
              <div style={evtStyles.eventInfo}>
                <div style={evtStyles.eventTitle}>{row[0] || "—"}</div>
                <div style={evtStyles.eventDate}>
                  {row.slice(1).join(" · ") || "Empty row"}
                </div>
              </div>
              <div style={evtStyles.eventActions}>
                {idx > 0 && (
                  <button onClick={() => handleMoveRow(idx, -1)} style={evtStyles.iconBtn} title="Move up">&#9650;</button>
                )}
                {idx < rowList.length - 1 && (
                  <button onClick={() => handleMoveRow(idx, 1)} style={evtStyles.iconBtn} title="Move down">&#9660;</button>
                )}
                <button onClick={() => setEditRowIdx(idx)} style={evtStyles.iconBtn} title="Edit">&#9998;</button>
                <button onClick={() => handleDeleteRow(idx)} style={{ ...evtStyles.iconBtn, color: "#dc2626" }} title="Delete">&#10005;</button>
              </div>
            </div>
          ))}
          <button onClick={handleAddRow} style={evtStyles.addBtn}>+ Add Row</button>
        </div>
      </div>

      {/* ── Row edit modal ── */}
      {editRowIdx !== null && (
        <TableRowModal
          columns={cols}
          initial={editRowIdx >= 0 ? rowList[editRowIdx] : undefined}
          onSave={handleSaveRow}
          onCancel={() => setEditRowIdx(null)}
        />
      )}
    </div>
  );
}

function TableRowModal({ columns, initial, onSave, onCancel }: {
  columns: string[];
  initial?: string[];
  onSave: (cells: string[]) => void;
  onCancel: () => void;
}) {
  const [cells, setCells] = useState<string[]>(
    columns.map((_, i) => initial?.[i] ?? ""),
  );

  const updateCell = (idx: number, val: string) => {
    const updated = [...cells];
    updated[idx] = val;
    setCells(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(cells);
  };

  return (
    <div style={evtStyles.overlay} onClick={onCancel}>
      <div style={{ ...evtStyles.modal, width: "400px" }} onClick={(e) => e.stopPropagation()}>
        <div style={evtStyles.modalHeader}>
          <span style={{ fontWeight: 600, fontSize: "14px" }}>{initial ? "Edit Row" : "Add Row"}</span>
          <button onClick={onCancel} style={evtStyles.closeBtn}>&#10005;</button>
        </div>
        <form onSubmit={handleSubmit} style={evtStyles.form}>
          {columns.map((col, idx) => (
            <div key={idx} style={evtStyles.formField}>
              <label style={evtStyles.formLabel}>{col}</label>
              <input
                style={evtStyles.formInput}
                value={cells[idx] ?? ""}
                onChange={(e) => updateCell(idx, e.target.value)}
                placeholder={`Enter ${col.toLowerCase()}...`}
                autoFocus={idx === 0}
              />
            </div>
          ))}
          <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end", marginTop: "4px" }}>
            <button type="button" onClick={onCancel} style={evtStyles.cancelBtn}>Cancel</button>
            <button type="submit" style={evtStyles.saveBtn}>
              {initial ? "Save Changes" : "Add Row"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const navLinkModeBtn: React.CSSProperties = {
  flex: 1, padding: "5px 8px", fontSize: "11px", fontWeight: 600,
  border: "1px solid #ddd", borderRadius: "4px", cursor: "pointer",
  background: "#f9fafb", color: "#666", textAlign: "center",
};
const navLinkModeBtnActive: React.CSSProperties = {
  background: "#2563eb", color: "#fff", borderColor: "#2563eb",
};

const evtStyles: Record<string, React.CSSProperties> = {
  label: { fontSize: "11px", color: "#666", fontWeight: 600 },
  eventRow: {
    display: "flex", alignItems: "center", gap: "6px",
    padding: "6px 8px", background: "#f9fafb", borderRadius: "6px",
    border: "1px solid #e5e5e5",
  },
  eventInfo: { flex: 1, minWidth: 0, overflow: "hidden" },
  eventTitle: { fontSize: "12px", fontWeight: 600, color: "#111", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  eventDate: { fontSize: "10px", color: "#888", marginTop: "1px" },
  eventActions: { display: "flex", gap: "2px", flexShrink: 0 },
  iconBtn: {
    background: "none", border: "none", padding: "2px 4px",
    fontSize: "11px", cursor: "pointer", color: "#666",
    borderRadius: "3px", lineHeight: 1,
  },
  addBtn: {
    padding: "6px 0", background: "none", border: "1px dashed #bbb",
    borderRadius: "6px", fontSize: "12px", color: "#2563eb",
    cursor: "pointer", fontWeight: 600,
  },
  overlay: {
    position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
    background: "rgba(0,0,0,0.4)", display: "flex",
    alignItems: "center", justifyContent: "center", zIndex: 10000,
  },
  modal: {
    background: "#fff", borderRadius: "12px", width: "420px",
    maxWidth: "90vw", maxHeight: "85vh", overflow: "auto",
    boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
  },
  modalHeader: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "14px 16px", borderBottom: "1px solid #eee",
  },
  closeBtn: {
    background: "none", border: "none", fontSize: "14px",
    cursor: "pointer", color: "#888", padding: "2px 6px",
  },
  form: {
    padding: "16px", display: "flex", flexDirection: "column", gap: "10px",
  },
  formField: { display: "flex", flexDirection: "column", gap: "3px" },
  formLabel: { fontSize: "11px", color: "#555", fontWeight: 600 },
  formInput: {
    padding: "7px 10px", border: "1px solid #ddd", borderRadius: "6px",
    fontSize: "13px", fontFamily: "inherit", outline: "none",
    width: "100%", boxSizing: "border-box" as const,
  },
  cancelBtn: {
    padding: "7px 16px", background: "#f3f4f6", border: "1px solid #ddd",
    borderRadius: "6px", fontSize: "12px", cursor: "pointer", fontWeight: 600,
    color: "#555",
  },
  saveBtn: {
    padding: "7px 20px", background: "#2563eb", border: "none",
    borderRadius: "6px", fontSize: "12px", cursor: "pointer", fontWeight: 600,
    color: "#fff",
  },
};

const styles: Record<string, React.CSSProperties> = {
  section: {
    padding: "10px 12px", borderBottom: "1px solid #eee",
    display: "flex", flexDirection: "column", gap: "8px",
  },
  sectionTitle: {
    fontSize: "11px", fontWeight: 700, textTransform: "uppercase",
    letterSpacing: "0.05em", color: "#888",
  },
  field: {
    display: "flex", flexDirection: "column", gap: "3px",
  },
  label: {
    fontSize: "11px", color: "#666",
  },
  input: {
    padding: "5px 8px", border: "1px solid #ddd", borderRadius: "4px",
    fontSize: "12px", fontFamily: "inherit", outline: "none",
    width: "100%", boxSizing: "border-box",
  },
};
