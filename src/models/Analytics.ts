import { Schema, models, model } from "mongoose";

const ListenerSessionSchema = new Schema(
  {
    sessionId: { type: String, required: true, index: true },
    startedAt: { type: Date, required: true },
    endedAt: { type: Date },
    userAgent: { type: String },
    locale: { type: String },
    country: { type: String },
  },
  { timestamps: true },
);

ListenerSessionSchema.index({ startedAt: -1 });

export const ListenerSession =
  models.ListenerSession || model("ListenerSession", ListenerSessionSchema);

const AuditLogSchema = new Schema(
  {
    actorId: { type: Schema.Types.ObjectId, ref: "User" },
    action: { type: String, required: true, index: true },
    entity: { type: String },
    entityId: { type: String },
    meta: { type: Schema.Types.Mixed },
    ip: { type: String },
  },
  { timestamps: true },
);

AuditLogSchema.index({ createdAt: -1 });

export const AuditLog = models.AuditLog || model("AuditLog", AuditLogSchema);

const NowPlayingSchema = new Schema(
  {
    key: { type: String, default: "current", unique: true },
    title: { type: String, default: "GBN Radio Live" },
    artist: { type: String, default: "Grace Broadcasting Network" },
    artworkUrl: { type: String, default: "" },
    programmeId: { type: Schema.Types.ObjectId, ref: "Programme" },
    presenterId: { type: Schema.Types.ObjectId, ref: "Presenter" },
    history: [
      {
        title: String,
        artist: String,
        playedAt: { type: Date, default: Date.now },
      },
    ],
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

export const NowPlaying =
  models.NowPlaying || model("NowPlaying", NowPlayingSchema);
