import mongoose from "mongoose";

const challengeResultSchema = new mongoose.Schema(
  {
    challengeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Challenge",
      required: true,
      unique: true,
    },
    winnerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    creatorStreak: { type: Number, required: true },
    opponentStreak: { type: Number, required: true },
    creatorOnTrackDays: { type: Number, required: true },
    opponentOnTrackDays: { type: Number, required: true },
    pointsMoved: { type: Number, required: true },
    creatorConfirmedAt: { type: Date, default: null },
    opponentConfirmedAt: { type: Date, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const ChallengeResult = mongoose.model("ChallengeResult", challengeResultSchema);
