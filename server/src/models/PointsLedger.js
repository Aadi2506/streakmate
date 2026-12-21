import mongoose from "mongoose";

const pointsLedgerSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    amount: { type: Number, required: true },
    reason: {
      type: String,
      enum: [
        "WELCOME_BONUS",
        "DAILY_CHECKIN",
        "STREAK_7_BONUS",
        "STREAK_30_BONUS",
        "CHALLENGE_STAKE_LOCK",
        "CHALLENGE_WIN_POOL",
        "CHALLENGE_DRAW_REFUND",
        "FRIEND_CHEER",
        "SOS_URGE_OVERCOME",
        "COSMETIC_PURCHASE",
      ],
      required: true,
    },
    challengeId: { type: mongoose.Schema.Types.ObjectId, ref: "Challenge", default: null },
    seedKey: { type: String, unique: true, sparse: true, default: undefined },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const PointsLedger = mongoose.model("PointsLedger", pointsLedgerSchema);
