import type { SchemaNode, GlobalStyles } from "../schemas/index.js";

export interface Tenant {
  _id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Site {
  _id: string;
  tenantId: string;
  name: string;
  slug: string;
  globalStyles?: GlobalStyles;
  domain?: string;
  subdomain?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Page {
  _id: string;
  siteId: string;
  tenantId: string;
  title: string;
  slug: string;
  schemaJson: SchemaNode[];
  status: "draft" | "published";
  createdAt: Date;
  updatedAt: Date;
}

export interface Template {
  _id: string;
  tenantId?: string;
  type: "kit" | "page" | "block";
  name: string;
  category?: string;
  schemaJson: SchemaNode[];
  globalStyles?: GlobalStyles;
  createdAt: Date;
  updatedAt: Date;
}

export interface Asset {
  _id: string;
  tenantId: string;
  siteId?: string;
  filename: string;
  mimeType: string;
  url: string;
  size: number;
  createdAt: Date;
}

export interface PublishVersion {
  _id: string;
  pageId: string;
  siteId: string;
  version: number;
  schemaJson: SchemaNode[];
  outputHtml: string;
  outputCss: string;
  publishedAt: Date;
  publishedBy: string;
}

export type Role = "owner" | "admin" | "editor" | "viewer";

export interface User {
  _id: string;
  tenantId: string;
  email: string;
  name: string;
  role: Role;
  createdAt: Date;
}
