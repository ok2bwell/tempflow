import mongoose, { Schema, type Document } from "mongoose";

export interface PageDoc extends Document {
  siteId: mongoose.Types.ObjectId;
  tenantId: mongoose.Types.ObjectId;
  title: string;
  slug: string;
  schemaJson: unknown[];
  status: "draft" | "published";
  createdAt: Date;
  updatedAt: Date;
}

const pageSchema = new Schema<PageDoc>(
  {
    siteId: {
      type: Schema.Types.ObjectId,
      ref: "Site",
      required: true,
      index: true,
    },
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    slug: { type: String, required: true },
    schemaJson: { type: [Schema.Types.Mixed], default: [] },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },
  },
  { timestamps: true },
);

pageSchema.index({ siteId: 1, slug: 1 }, { unique: true });

export const PageModel = mongoose.model<PageDoc>("Page", pageSchema);
