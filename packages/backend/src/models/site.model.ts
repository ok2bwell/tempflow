import mongoose, { Schema, type Document } from "mongoose";

export interface SiteDoc extends Document {
  tenantId: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  globalStyles: Record<string, unknown>;
  headerJson: unknown[];
  footerJson: unknown[];
  domain?: string;
  subdomain?: string;
  createdAt: Date;
  updatedAt: Date;
}

const siteSchema = new Schema<SiteDoc>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },
    name: { type: String, required: true },
    slug: { type: String, required: true },
    globalStyles: { type: Schema.Types.Mixed, default: {} },
    headerJson: { type: [Schema.Types.Mixed], default: [] },
    footerJson: { type: [Schema.Types.Mixed], default: [] },
    domain: { type: String },
    subdomain: { type: String },
  },
  { timestamps: true },
);

siteSchema.index({ tenantId: 1, slug: 1 }, { unique: true });

export const SiteModel = mongoose.model<SiteDoc>("Site", siteSchema);
