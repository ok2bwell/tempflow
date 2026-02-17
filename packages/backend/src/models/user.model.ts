import mongoose, { Schema, type Document } from "mongoose";

export interface UserDoc extends Document {
  tenantId: mongoose.Types.ObjectId;
  email: string;
  passwordHash: string;
  name: string;
  role: "owner" | "admin" | "editor" | "viewer";
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDoc>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true },
    role: {
      type: String,
      enum: ["owner", "admin", "editor", "viewer"],
      default: "editor",
    },
  },
  { timestamps: true },
);

export const UserModel = mongoose.model<UserDoc>("User", userSchema);
