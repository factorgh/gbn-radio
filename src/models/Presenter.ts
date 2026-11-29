import { Schema, models, model } from "mongoose";

const PresenterSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    bio: { type: String, default: "" },
    photoUrl: { type: String, default: "" },
    roleTitle: { type: String, default: "Presenter" },
    featured: { type: Boolean, default: false, index: true },
    socials: {
      facebook: String,
      instagram: String,
      twitter: String,
      youtube: String,
      website: String,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Presenter = models.Presenter || model("Presenter", PresenterSchema);
