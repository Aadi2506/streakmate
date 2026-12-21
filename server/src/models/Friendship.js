import mongoose from "mongoose";

const friendshipSchema = new mongoose.Schema(
  {
    requesterId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    addresseeId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    status: {
      type: String,
      enum: ["PENDING", "ACCEPTED", "DECLINED", "BLOCKED"],
      default: "PENDING",
    },
  },
  { timestamps: true }
);

friendshipSchema.index({ requesterId: 1, addresseeId: 1 }, { unique: true });

export const Friendship = mongoose.model("Friendship", friendshipSchema);
