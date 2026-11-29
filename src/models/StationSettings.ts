import { Schema, models, model } from "mongoose";

const StationSettingsSchema = new Schema(
  {
    key: { type: String, default: "default", unique: true },
    stationName: { type: String, default: "GBN Radio" },
    fullName: { type: String, default: "Grace Broadcasting Network" },
    tagline: {
      type: String,
      default: "The Voice That Connects the World.",
    },
    logoUrl: {
      type: String,
      default: "/branding/logos/gbn-logo-01-headphones.jpg",
    },
    timezone: { type: String, default: "Africa/Accra" },
    email: { type: String, default: "hello@gbnradio.com" },
    phone: { type: String, default: "" },
    whatsapp: { type: String, default: "" },
    address: { type: String, default: "Accra, Ghana" },
    about: {
      type: String,
      default:
        "GBN Radio — Grace Broadcasting Network — broadcasts gospel music, sermons, interviews, news, and lifestyle programming from Ghana to the world.",
    },
    socials: {
      facebook: String,
      instagram: String,
      twitter: String,
      youtube: String,
      tiktok: String,
    },
    stream: {
      primaryUrl: {
        type: String,
        default: process.env.NEXT_PUBLIC_STREAM_URL || "http://localhost:8000/stream",
      },
      backupUrls: { type: [String], default: [] },
      statusUrl: {
        type: String,
        default: process.env.STREAM_STATUS_URL || "",
      },
      playerEnabled: { type: Boolean, default: true },
      format: {
        type: String,
        enum: ["mp3", "aac", "unknown"],
        default: "mp3",
      },
      metadata: {
        bitrate: String,
        mount: String,
        description: String,
      },
    },
  },
  { timestamps: true },
);

export const StationSettings =
  models.StationSettings || model("StationSettings", StationSettingsSchema);
