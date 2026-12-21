import mongoose from "mongoose";

const checkInSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: Date, required: true },
    status: { type: String, enum: ["ON_TRACK", "SLIPPED"], required: true },
    note: { type: String, default: null, maxlength: 500 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

checkInSchema.index({ userId: 1, date: 1 }, { unique: true });

export const CheckIn = mongoose.model("CheckIn", checkInSchema);
