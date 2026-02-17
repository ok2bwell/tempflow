import mongoose, { Schema, type Document } from "mongoose";

export interface TemplateDoc extends Document {
  tenantId?: mongoose.Types.ObjectId;
  type: "kit" | "page" | "block";
  name: string;
  category?: string;
  industry?: string;
  description?: string;
  tags?: string[];
  previewColors?: { primary: string; secondary: string; accent: string };
  schemaJson: unknown[];
  globalStyles?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const templateSchema = new Schema<TemplateDoc>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: "Tenant",
      index: true,
    },
    type: {
      type: String,
      enum: ["kit", "page", "block"],
      required: true,
    },
    name: { type: String, required: true },
    category: { type: String },
    industry: { type: String, index: true },
    description: { type: String },
    tags: { type: [String], default: [] },
    previewColors: {
      primary: { type: String },
      secondary: { type: String },
      accent: { type: String },
    },
    schemaJson: { type: [Schema.Types.Mixed], default: [] },
    globalStyles: { type: Schema.Types.Mixed },
  },
  { timestamps: true },
);

export const TemplateModel = mongoose.model<TemplateDoc>(
  "Template",
  templateSchema,
);
