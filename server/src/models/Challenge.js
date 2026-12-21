import mongoose from "mongoose";

const challengeSchema = new mongoose.Schema(
  {
    creatorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    opponentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    durationDays: { type: Number, enum: [7, 14, 30], required: true },
    stakePoints: { type: Number, required: true, min: 10, max: 100 },
    status: {
      type: String,
      enum: ["PENDING", "ACTIVE", "COMPLETED", "CANCELLED", "DISPUTED"],
      default: "PENDING",
      index: true,
    },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
    winnerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    resultType: { type: String, enum: ["WIN", "DRAW", "WALKOVER", null], default: null },
    seedKey: { type: String, unique: true, sparse: true, default: undefined },
  },
  { timestamps: true }
);

export const Challenge = mongoose.model("Challenge", challengeSchema);
