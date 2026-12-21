import { Router } from "express";
import { z } from "zod";
import { CheckIn, Streak, PointsLedger, User } from "../models/index.js";
import { requireAuth } from "../middleware/auth.js";
import { parseDate, formatDate } from "../utils/dates.js";
import { apiSuccess, asyncHandler } from "../utils/http.js";

const router = Router();

const createCheckInSchema = z.object({
  status: z.enum(["ON_TRACK", "SLIPPED"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  note: z.string().max(500).optional(),
  mood: z.string().max(50).optional(),
  triggers: z.union([z.array(z.string()), z.string()]).optional(),
  reflection: z.string().max(500).optional(),
});

function calculateStreakUpdate({ status, targetDate, currentStreak, bestStreak, lastCheckInDate, existingStatus }) {
  if (status === "SLIPPED") {
    return { newCurrentStreak: 0, newBestStreak: bestStreak, pointsToAward: [] };
  }
  if (existingStatus === "ON_TRACK") {
    return { newCurrentStreak: currentStreak, newBestStreak: bestStreak, pointsToAward: [] };
  }

  let newCurrentStreak = 1;
  if (lastCheckInDate) {
    const diff = Math.round((targetDate.getTime() - lastCheckInDate.getTime()) / (1000 * 60 * 60 * 24));
    if (diff === 1) newCurrentStreak = currentStreak + 1;
    else if (diff === 0) newCurrentStreak = currentStreak > 0 ? currentStreak : 1;
    else newCurrentStreak = 1;
  }

  const newBestStreak = Math.max(bestStreak, newCurrentStreak);
  const pointsToAward = [{ amount: 5, reason: "DAILY_CHECKIN" }];
  if (newCurrentStreak === 7) pointsToAward.push({ amount: 30, reason: "STREAK_7_BONUS" });
  if (newCurrentStreak === 30) pointsToAward.push({ amount: 150, reason: "STREAK_30_BONUS" });

  return { newCurrentStreak, newBestStreak, pointsToAward };
}

router.use(requireAuth);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const filter = { userId: req.user.userId };
    if (req.query.from || req.query.to) {
      filter.date = {};
      if (req.query.from) filter.date.$gte = parseDate(String(req.query.from));
      if (req.query.to) filter.date.$lte = parseDate(String(req.query.to));
    }

    const checkIns = await CheckIn.find(filter).sort({ date: -1 });
    return apiSuccess(
      res,
      checkIns.map((c) => ({
        id: String(c._id),
        date: formatDate(c.date),
        status: c.status,
        note: c.note,
        createdAt: c.createdAt.toISOString(),
      }))
    );
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const input = createCheckInSchema.parse(req.body);
    const userId = req.user.userId;
    const targetDate = parseDate(input.date);

    const [existingCheckIn, existingStreak] = await Promise.all([
      CheckIn.findOne({ userId, date: targetDate }),
      Streak.findOne({ userId }),
    ]);

    const update = calculateStreakUpdate({
      status: input.status,
      targetDate,
      currentStreak: existingStreak?.currentStreak ?? 0,
      bestStreak: existingStreak?.bestStreak ?? 0,
      lastCheckInDate: existingStreak?.lastCheckInDate ?? null,
      existingStatus: existingCheckIn?.status ?? null,
    });

    const parts = [];
    if (input.note) parts.push(input.note);
    if (input.mood) parts.push(`Mood: ${input.mood}`);
    if (input.triggers) {
      parts.push(`Triggers: ${Array.isArray(input.triggers) ? input.triggers.join(", ") : input.triggers}`);
    }
    if (input.reflection) parts.push(`Reflection: ${input.reflection}`);
    const finalNote = parts.length > 0 ? parts.join(" | ").slice(0, 500) : null;

    const checkIn = await CheckIn.findOneAndUpdate(
      { userId, date: targetDate },
      { $set: { status: input.status, note: finalNote } },
      { upsert: true, new: true }
    );

    await Streak.findOneAndUpdate(
      { userId },
      {
        $set: {
          currentStreak: update.newCurrentStreak,
          bestStreak: update.newBestStreak,
          lastCheckInDate: targetDate,
        },
      },
      { upsert: true, new: true }
    );

    for (const award of update.pointsToAward) {
      await PointsLedger.create({ userId, amount: award.amount, reason: award.reason });
      await User.findByIdAndUpdate(userId, { $inc: { pointsBalance: award.amount } });
    }

    return apiSuccess(
      res,
      {
        id: String(checkIn._id),
        date: formatDate(checkIn.date),
        status: checkIn.status,
        note: checkIn.note,
        createdAt: checkIn.createdAt.toISOString(),
      },
      201
    );
  })
);

export default router;
