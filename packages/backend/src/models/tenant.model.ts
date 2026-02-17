import mongoose, { Schema, type Document } from "mongoose";

export interface TenantDoc extends Document {
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

const tenantSchema = new Schema<TenantDoc>(
  {
    name: { type: String, required: true },
  },
  { timestamps: true },
);

export const TenantModel = mongoose.model<TenantDoc>("Tenant", tenantSchema);
