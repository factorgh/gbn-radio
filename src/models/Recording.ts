import { Schema, models, model } from "mongoose";

const RecordingSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["recording", "processing", "ready", "failed"],
      default: "recording",
      index: true,
    },
    startedAt: { type: Date, required: true },
    endedAt: { type: Date },
    durationSec: { type: Number, default: 0 },
    fileName: { type: String },
    publicUrl: { type: String },
    fileSize: { type: Number, default: 0 },
    pid: { type: Number },
    error: { type: String },
    startedBy: { type: Schema.Types.ObjectId, ref: "User" },
    programmeId: { type: Schema.Types.ObjectId, ref: "Programme" },
  },
  { timestamps: true },
);

RecordingSchema.index({ createdAt: -1 });

export const Recording =
  models.Recording || model("Recording", RecordingSchema);
