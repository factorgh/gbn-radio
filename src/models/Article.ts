import { Schema, models, model } from "mongoose";

const ArticleSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    excerpt: { type: String, default: "" },
    body: { type: String, required: true },
    coverImageUrl: { type: String, default: "" },
    categoryIds: [{ type: Schema.Types.ObjectId, ref: "Category" }],
    authorId: { type: Schema.Types.ObjectId, ref: "User" },
    status: {
      type: String,
      enum: ["draft", "scheduled", "published", "archived"],
      default: "draft",
      index: true,
    },
    featured: { type: Boolean, default: false, index: true },
    publishedAt: { type: Date, index: true },
    scheduledFor: { type: Date },
    locale: { type: String, default: "en", index: true },
  },
  { timestamps: true },
);

ArticleSchema.index({ title: "text", excerpt: "text", body: "text" });

export const Article = models.Article || model("Article", ArticleSchema);
