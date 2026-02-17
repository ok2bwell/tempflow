import { apiFetch } from "./client";

export interface TemplateResponse {
  _id: string;
  type: "kit" | "page" | "block";
  name: string;
  category?: string;
  industry?: string;
  description?: string;
  tags?: string[];
  previewColors?: { primary: string; secondary: string; accent: string };
  schemaJson: unknown[];
  globalStyles?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export function getTemplates(
  type?: string,
  industry?: string,
  search?: string,
): Promise<TemplateResponse[]> {
  const params = new URLSearchParams();
  if (type) params.set("type", type);
  if (industry) params.set("industry", industry);
  if (search) params.set("search", search);
  const query = params.toString() ? `?${params}` : "";
  return apiFetch<TemplateResponse[]>(`/templates${query}`);
}

export function getTemplate(id: string): Promise<TemplateResponse> {
  return apiFetch<TemplateResponse>(`/templates/${id}`);
}
