import { Schema, models, model, type InferSchemaType } from "mongoose";
import type { UserRole } from "@/types";

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: [
        "super_admin",
        "admin",
        "editor",
        "presenter",
        "content_manager",
      ] satisfies UserRole[],
      default: "editor",
      index: true,
    },
    avatarUrl: { type: String },
    presenterId: { type: Schema.Types.ObjectId, ref: "Presenter" },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
  },
  { timestamps: true },
);

export type UserDocument = InferSchemaType<typeof UserSchema> & {
  _id: Schema.Types.ObjectId;
};

export const User = models.User || model("User", UserSchema);
