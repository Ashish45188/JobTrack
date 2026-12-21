import mongoose from "mongoose";

export const APPLICATION_STATUSES = Object.freeze([
  "Applied",
  "Interview",
  "Selected",
  "Rejected",
]);

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    position: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: "Applied",
      required: true,
    },
    appliedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    location: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "",
    },
    employmentType: {
      type: String,
      trim: true,
      maxlength: 60,
      default: "",
    },
    link: {
      type: String,
      trim: true,
      maxlength: 2048,
      default: "",
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
  },
  { timestamps: true },
);

applicationSchema.index({ userId: 1, appliedAt: -1 });

export default mongoose.models.Application ||
  mongoose.model("Application", applicationSchema);
