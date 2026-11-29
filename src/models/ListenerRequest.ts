import { Schema, models, model } from "mongoose";

const ListenerRequestSchema = new Schema(
  {
    type: {
      type: String,
      enum: ["song_request", "dedication", "message", "suggestion"],
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    songTitle: { type: String },
    artist: { type: String },
    dedicationTo: { type: String },
    message: { type: String, required: true },
    programmeId: { type: Schema.Types.ObjectId, ref: "Programme" },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "archived"],
      default: "pending",
      index: true,
    },
    adminNote: { type: String },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    reviewedAt: { type: Date },
  },
  { timestamps: true },
);

export const ListenerRequest =
  models.ListenerRequest || model("ListenerRequest", ListenerRequestSchema);
