import { getToken } from "./client";

export interface AssetResponse {
  _id: string;
  tenantId: string;
  siteId: string;
  filename: string;
  mimeType: string;
  url: string;
  size: number;
  createdAt: string;
}

const API_BASE = "/api";

export async function getAssets(siteId: string): Promise<AssetResponse[]> {
  const res = await fetch(`${API_BASE}/sites/${siteId}/assets`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
  return res.json();
}

export async function uploadAsset(
  siteId: string,
  file: File,
): Promise<AssetResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/sites/${siteId}/assets`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getToken()}` },
    body: formData,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Upload failed: ${res.status}`);
  }
  return res.json();
}

export async function deleteAsset(assetId: string): Promise<void> {
  const res = await fetch(`${API_BASE}/assets/${assetId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Delete failed: ${res.status}`);
  }
}
