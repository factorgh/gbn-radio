import { Schema, models, model } from "mongoose";

const CategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    type: {
      type: String,
      enum: ["article", "programme", "general"],
      default: "article",
      index: true,
    },
    description: { type: String, default: "" },
  },
  { timestamps: true },
);

export const Category = models.Category || model("Category", CategorySchema);
