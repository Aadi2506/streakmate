import mongoose from "mongoose";

const goalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  type: { type: String, enum: ["QUIT", "REDUCE"], required: true },
  targetPerWeek: { type: Number, default: null },
  whyNote: { type: String, default: null },
  startDate: { type: Date, default: Date.now },
});

export const Goal = mongoose.model("Goal", goalSchema);
