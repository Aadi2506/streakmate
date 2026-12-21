import mongoose from "mongoose";

const challengeReportSchema = new mongoose.Schema({
  challengeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Challenge",
    required: true,
    unique: true,
  },
  generatedAt: { type: Date, default: Date.now },
  summaryJson: { type: mongoose.Schema.Types.Mixed, required: true },
});

export const ChallengeReport = mongoose.model("ChallengeReport", challengeReportSchema);
