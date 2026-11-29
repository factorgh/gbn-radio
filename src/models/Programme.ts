import { Schema, models, model } from "mongoose";

const ScheduleSlotSchema = new Schema(
  {
    dayOfWeek: { type: Number, min: 0, max: 6, required: true }, // 0=Sun
    startTime: { type: String, required: true }, // HH:mm in station TZ
    endTime: { type: String, required: true },
    isRecurring: { type: Boolean, default: true },
    specialDate: { type: Date },
  },
  { _id: false },
);

const ProgrammeSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, default: "" },
    category: { type: String, default: "General", index: true },
    artworkUrl: { type: String, default: "" },
    presenterIds: [{ type: Schema.Types.ObjectId, ref: "Presenter" }],
    schedule: { type: [ScheduleSlotSchema], default: [] },
    isSpecial: { type: Boolean, default: false },
    featured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

ProgrammeSchema.index({ "schedule.dayOfWeek": 1, "schedule.startTime": 1 });

export const Programme =
  models.Programme || model("Programme", ProgrammeSchema);
