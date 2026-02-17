import React, { useEffect, useState } from "react";
import {
  getAssets,
  deleteAsset,
  type AssetResponse,
} from "../../../api/assets.api";

interface ImageLibraryModalProps {
  siteId: string;
  onSelect: (url: string) => void;
  onClose: () => void;
}

export function ImageLibraryModal({
  siteId,
  onSelect,
  onClose,
}: ImageLibraryModalProps) {
  const [assets, setAssets] = useState<AssetResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getAssets(siteId)
      .then((data) => {
        if (!cancelled) setAssets(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [siteId]);

  const handleDelete = async (assetId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteAsset(assetId);
      setAssets((prev) => prev.filter((a) => a._id !== assetId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <span style={{ fontWeight: 600, fontSize: "14px" }}>
            Image Library
          </span>
          <button onClick={onClose} style={styles.closeBtn}>
            &#10005;
          </button>
        </div>

        <div style={styles.body}>
          {loading && (
            <div style={styles.empty}>Loading images...</div>
          )}
          {error && <div style={styles.error}>{error}</div>}
          {!loading && !error && assets.length === 0 && (
            <div style={styles.empty}>
              No images uploaded yet. Use the Upload button to add images.
            </div>
          )}
          {!loading && assets.length > 0 && (
            <div style={styles.grid}>
              {assets.map((asset) => (
                <div
                  key={asset._id}
                  style={styles.card}
                  onClick={() => onSelect(asset.url)}
                  title={asset.filename}
                >
                  <img
                    src={asset.url}
                    alt={asset.filename}
                    style={styles.thumb}
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                  <div style={styles.cardInfo}>
                    <div style={styles.cardName}>{asset.filename}</div>
                    <div style={styles.cardSize}>
                      {formatSize(asset.size)}
                    </div>
                  </div>
                  <button
                    onClick={(e) => handleDelete(asset._id, e)}
                    style={styles.deleteBtn}
                    title="Delete image"
                  >
                    &#10005;
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0,0,0,0.4)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10000,
  },
  modal: {
    background: "#fff",
    borderRadius: "12px",
    width: "600px",
    maxWidth: "90vw",
    maxHeight: "80vh",
    overflow: "hidden",
    boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "14px 16px",
    borderBottom: "1px solid #eee",
    flexShrink: 0,
  },
  closeBtn: {
    background: "none",
    border: "none",
    fontSize: "14px",
    cursor: "pointer",
    color: "#888",
    padding: "2px 6px",
  },
  body: {
    flex: 1,
    overflow: "auto",
    padding: "16px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
    gap: "10px",
  },
  card: {
    border: "1px solid #e5e5e5",
    borderRadius: "8px",
    overflow: "hidden",
    cursor: "pointer",
    position: "relative",
    background: "#f9fafb",
    transition: "border-color 0.15s",
  },
  thumb: {
    width: "100%",
    aspectRatio: "1",
    objectFit: "cover",
    display: "block",
  },
  cardInfo: {
    padding: "4px 6px",
  },
  cardName: {
    fontSize: "10px",
    color: "#333",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  cardSize: {
    fontSize: "9px",
    color: "#999",
  },
  deleteBtn: {
    position: "absolute",
    top: "4px",
    right: "4px",
    background: "rgba(0,0,0,0.6)",
    color: "#fff",
    border: "none",
    borderRadius: "50%",
    width: "20px",
    height: "20px",
    fontSize: "10px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    opacity: 0.7,
  },
  empty: {
    textAlign: "center",
    color: "#999",
    fontSize: "13px",
    padding: "40px 20px",
  },
  error: {
    textAlign: "center",
    color: "#dc2626",
    fontSize: "13px",
    padding: "12px",
  },
};
