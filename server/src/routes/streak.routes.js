import { Router } from "express";
import { Streak, CheckIn } from "../models/index.js";
import { requireAuth } from "../middleware/auth.js";
import { formatDate } from "../utils/dates.js";
import { apiSuccess, asyncHandler } from "../utils/http.js";

const router = Router();

router.get(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const userId = req.user.userId;
    const [streak, totalCleanDays] = await Promise.all([
      Streak.findOne({ userId }),
      CheckIn.countDocuments({ userId, status: "ON_TRACK" }),
    ]);

    return apiSuccess(res, {
      currentStreak: streak?.currentStreak ?? 0,
      bestStreak: streak?.bestStreak ?? 0,
      lastCheckInDate: streak?.lastCheckInDate ? formatDate(streak.lastCheckInDate) : null,
      totalCleanDays,
    });
  })
);

export default router;
