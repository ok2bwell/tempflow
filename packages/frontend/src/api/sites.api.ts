import { apiFetch } from "./client";

export interface SiteResponse {
  _id: string;
  name: string;
  slug: string;
  globalStyles: Record<string, unknown>;
  headerJson?: unknown[];
  footerJson?: unknown[];
  createdAt: string;
  updatedAt: string;
}

export interface PageResponse {
  _id: string;
  siteId: string;
  title: string;
  slug: string;
  schemaJson: unknown[];
  status: string;
  createdAt: string;
  updatedAt: string;
}

export function getSites(): Promise<SiteResponse[]> {
  return apiFetch<SiteResponse[]>("/sites");
}

export function createSite(data: {
  name: string;
  globalStyles?: Record<string, unknown>;
}): Promise<SiteResponse> {
  return apiFetch<SiteResponse>("/sites", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function getSite(siteId: string): Promise<SiteResponse> {
  return apiFetch<SiteResponse>(`/sites/${siteId}`);
}

export function updateSite(
  siteId: string,
  data: { name?: string; globalStyles?: Record<string, unknown>; headerJson?: unknown[]; footerJson?: unknown[] },
): Promise<SiteResponse> {
  return apiFetch<SiteResponse>(`/sites/${siteId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function getPages(siteId: string): Promise<PageResponse[]> {
  return apiFetch<PageResponse[]>(`/sites/${siteId}/pages`);
}

export function createPage(
  siteId: string,
  data: { title: string; slug: string; schemaJson?: unknown[] },
): Promise<PageResponse> {
  return apiFetch<PageResponse>(`/sites/${siteId}/pages`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function getPage(pageId: string): Promise<PageResponse> {
  return apiFetch<PageResponse>(`/pages/${pageId}`);
}

export function updatePage(
  pageId: string,
  data: { title?: string; schemaJson?: unknown[] },
): Promise<PageResponse> {
  return apiFetch<PageResponse>(`/pages/${pageId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deletePage(pageId: string): Promise<{ success: boolean }> {
  return apiFetch<{ success: boolean }>(`/pages/${pageId}`, {
    method: "DELETE",
  });
}
