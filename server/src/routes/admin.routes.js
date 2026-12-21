import { Router } from "express";
import { User, CheckIn, Challenge, Friendship, PointsLedger } from "../models/index.js";
import { requireAdmin } from "../middleware/auth.js";
import { apiSuccess, asyncHandler } from "../utils/http.js";

const router = Router();

router.get(
  "/metrics",
  requireAdmin,
  asyncHandler(async (_req, res) => {
    const [
      totalUsers,
      activeUsers,
      totalCheckIns,
      onTrackCheckIns,
      activeChallenges,
      completedChallenges,
      disputedChallenges,
      totalFriendships,
      totalLedgerEntries,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      CheckIn.countDocuments(),
      CheckIn.countDocuments({ status: "ON_TRACK" }),
      Challenge.countDocuments({ status: "ACTIVE" }),
      Challenge.countDocuments({ status: "COMPLETED" }),
      Challenge.countDocuments({ status: "DISPUTED" }),
      Friendship.countDocuments({ status: "ACCEPTED" }),
      PointsLedger.countDocuments(),
    ]);

    return apiSuccess(res, {
      totalUsers,
      activeUsers,
      totalCheckIns,
      onTrackCheckIns,
      checkInRate: totalCheckIns > 0 ? Math.round((onTrackCheckIns / totalCheckIns) * 100) : 0,
      activeChallenges,
      completedChallenges,
      disputedChallenges,
      totalFriendships,
      totalLedgerEntries,
    });
  })
);

export default router;
