import { Schema, models, model } from "mongoose";

const PollOptionSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    votes: { type: Number, default: 0 },
  },
  { _id: false },
);

const PollSchema = new Schema(
  {
    question: { type: String, required: true },
    options: { type: [PollOptionSchema], required: true },
    isActive: { type: Boolean, default: true, index: true },
    endsAt: { type: Date },
    allowMultiple: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Poll = models.Poll || model("Poll", PollSchema);
