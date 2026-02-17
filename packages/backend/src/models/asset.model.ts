import mongoose, { Schema, type Document } from "mongoose";

export interface AssetDoc extends Document {
  tenantId: mongoose.Types.ObjectId;
  siteId: mongoose.Types.ObjectId;
  filename: string;
  mimeType: string;
  url: string;
  size: number;
  createdAt: Date;
}

const assetSchema = new Schema<AssetDoc>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },
    siteId: {
      type: Schema.Types.ObjectId,
      ref: "Site",
      required: true,
      index: true,
    },
    filename: { type: String, required: true },
    mimeType: { type: String, required: true },
    url: { type: String, required: true },
    size: { type: Number, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

assetSchema.index({ tenantId: 1, siteId: 1 });

export const AssetModel = mongoose.model<AssetDoc>("Asset", assetSchema);
