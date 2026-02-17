import React, { useState, useEffect, useRef, useCallback } from "react";
import { uploadAsset } from "../../../api/assets.api";
import { ImageLibraryModal } from "./ImageLibraryModal";

interface ImagePickerProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  siteId: string;
}

function useDebouncedCallback(fn: (val: string) => void, delay: number) {
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const fnRef = useRef(fn);
  fnRef.current = fn;

  return useCallback(
    (val: string) => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => fnRef.current(val), delay);
    },
    [delay],
  );
}

export function ImagePicker({
  label,
  value,
  onChange,
  siteId,
}: ImagePickerProps) {
  const [draft, setDraft] = useState(value);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [showLibrary, setShowLibrary] = useState(false);
  const [imgBroken, setImgBroken] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraft(value);
    setImgBroken(false);
  }, [value]);

  const debouncedChange = useDebouncedCallback(onChange, 150);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setDraft(v);
    setImgBroken(false);
    debouncedChange(v);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const asset = await uploadAsset(siteId, file);
      setDraft(asset.url);
      setImgBroken(false);
      onChange(asset.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleLibrarySelect = (url: string) => {
    setDraft(url);
    setImgBroken(false);
    onChange(url);
    setShowLibrary(false);
  };

  return (
    <div style={styles.wrapper}>
      <label style={styles.label}>{label}</label>

      {draft && !imgBroken && (
        <img
          src={draft}
          alt=""
          style={styles.preview}
          onError={() => setImgBroken(true)}
        />
      )}

      <input
        style={styles.input}
        value={draft}
        onChange={handleInput}
        onBlur={() => {
          if (draft !== value) onChange(draft);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        }}
        placeholder="Paste URL or upload..."
      />

      <div style={styles.btnRow}>
        <button
          type="button"
          style={styles.btn}
          onClick={() => fileRef.current?.click()}
          disabled={uploading || !siteId}
        >
          {uploading ? "Uploading..." : "Upload"}
        </button>
        <button
          type="button"
          style={styles.btn}
          onClick={() => setShowLibrary(true)}
          disabled={!siteId}
        >
          Library
        </button>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp,image/svg+xml"
        style={{ display: "none" }}
        onChange={handleUpload}
      />

      {error && <div style={styles.error}>{error}</div>}

      {showLibrary && siteId && (
        <ImageLibraryModal
          siteId={siteId}
          onSelect={handleLibrarySelect}
          onClose={() => setShowLibrary(false)}
        />
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  label: {
    fontSize: "11px",
    color: "#666",
  },
  preview: {
    width: "100%",
    maxHeight: "100px",
    objectFit: "contain",
    borderRadius: "4px",
    background: "#f3f4f6",
    border: "1px solid #eee",
  },
  input: {
    padding: "5px 8px",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "12px",
    fontFamily: "inherit",
    outline: "none",
    width: "100%",
    boxSizing: "border-box" as const,
  },
  btnRow: {
    display: "flex",
    gap: "6px",
  },
  btn: {
    flex: 1,
    padding: "5px 0",
    background: "#f3f4f6",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "11px",
    cursor: "pointer",
    fontWeight: 600,
    color: "#555",
  },
  error: {
    fontSize: "10px",
    color: "#dc2626",
  },
};
