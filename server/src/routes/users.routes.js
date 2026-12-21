import { Router } from "express";
import { z } from "zod";
import { User, Goal, CheckIn, Streak, Friendship, Challenge, PointsLedger, RefreshToken } from "../models/index.js";
import { requireAuth } from "../middleware/auth.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import { clearAuthCookies } from "../utils/cookies.js";
import { apiSuccess, asyncHandler } from "../utils/http.js";
import { BadRequestError, ConflictError, NotFoundError } from "../utils/errors.js";

const router = Router();

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  nickname: z.string().trim().min(2).max(40).nullable().optional(),
  avatarKey: z.string().trim().min(1).max(40).optional(),
  anonymousMode: z.boolean().optional(),
});

const updateGoalSchema = z.object({
  type: z.enum(["QUIT", "REDUCE"]),
  targetPerWeek: z.number().int().min(1).max(7).nullable().optional(),
  whyNote: z.string().trim().max(300).nullable().optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z
    .string()
    .min(8)
    .max(72)
    .regex(/[a-zA-Z]/, "Password must contain at least one letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
});

router.use(requireAuth);

router.get(
  "/me",
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.userId);
    if (!user) throw new NotFoundError("User not found");

    const [goal, streak, totalOnTrackDays, challengesPlayed, challengesWon] = await Promise.all([
      Goal.findOne({ userId: user._id }),
      Streak.findOne({ userId: user._id }),
      CheckIn.countDocuments({ userId: user._id, status: "ON_TRACK" }),
      Challenge.countDocuments({
        $or: [{ creatorId: user._id }, { opponentId: user._id }],
        status: { $in: ["ACTIVE", "COMPLETED", "DISPUTED"] },
      }),
      Challenge.countDocuments({ winnerId: user._id, status: "COMPLETED" }),
    ]);

    return apiSuccess(res, {
      user: {
        ...user.toJSON(),
        goal: goal
          ? {
              type: goal.type,
              targetPerWeek: goal.targetPerWeek,
              whyNote: goal.whyNote,
              startDate: goal.startDate.toISOString(),
            }
          : null,
        streak: {
          currentStreak: streak?.currentStreak ?? 0,
          bestStreak: streak?.bestStreak ?? 0,
        },
      },
      stats: {
        currentStreak: streak?.currentStreak ?? 0,
        bestStreak: streak?.bestStreak ?? 0,
        totalOnTrackDays,
        pointsBalance: user.pointsBalance,
        challengesPlayed,
        challengesWon,
      },
    });
  })
);

router.patch(
  "/me",
  asyncHandler(async (req, res) => {
    const input = updateProfileSchema.parse(req.body);

    if (input.nickname) {
      const taken = await User.findOne({
        nickname: { $regex: new RegExp(`^${input.nickname.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
        _id: { $ne: req.user.userId },
      });
      if (taken) {
        throw new ConflictError("This nickname is already taken");
      }
    }

    const update = { ...input };
    if (input.nickname === null || input.nickname === "") {
      delete update.nickname;
    }

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      input.nickname === null || input.nickname === "" ? { $set: update, $unset: { nickname: 1 } } : { $set: update },
      { new: true }
    );
    if (!user) throw new NotFoundError("User not found");

    return apiSuccess(res, { user: user.toJSON() });
  })
);

router.delete(
  "/me",
  asyncHandler(async (req, res) => {
    const userId = req.user.userId;
    await Promise.all([
      RefreshToken.deleteMany({ userId }),
      Goal.deleteMany({ userId }),
      CheckIn.deleteMany({ userId }),
      Streak.deleteMany({ userId }),
      Friendship.deleteMany({ $or: [{ requesterId: userId }, { addresseeId: userId }] }),
      Challenge.deleteMany({ $or: [{ creatorId: userId }, { opponentId: userId }] }),
      PointsLedger.deleteMany({ userId }),
      User.findByIdAndDelete(userId),
    ]);
    clearAuthCookies(res);
    return apiSuccess(res, { message: "Account deleted successfully" });
  })
);

router.post(
  "/me/change-password",
  asyncHandler(async (req, res) => {
    const input = changePasswordSchema.parse(req.body);
    const user = await User.findById(req.user.userId);
    if (!user) throw new NotFoundError("User not found");

    const ok = await verifyPassword(input.currentPassword, user.passwordHash);
    if (!ok) throw new BadRequestError("Current password is incorrect");

    user.passwordHash = await hashPassword(input.newPassword);
    await user.save();
    await RefreshToken.updateMany({ userId: user._id, revokedAt: null }, { revokedAt: new Date() });

    return apiSuccess(res, { message: "Password updated successfully" });
  })
);

router.put(
  "/goal",
  asyncHandler(async (req, res) => {
    const input = updateGoalSchema.parse(req.body);
    const goal = await Goal.findOneAndUpdate(
      { userId: req.user.userId },
      {
        $set: {
          type: input.type,
          targetPerWeek: input.type === "REDUCE" ? (input.targetPerWeek ?? 1) : null,
          ...(input.whyNote !== undefined ? { whyNote: input.whyNote } : {}),
        },
        $setOnInsert: { startDate: new Date() },
      },
      { upsert: true, new: true }
    );
    return apiSuccess(res, {
      id: String(goal._id),
      type: goal.type,
      targetPerWeek: goal.targetPerWeek,
      whyNote: goal.whyNote,
      startDate: goal.startDate.toISOString(),
    });
  })
);

router.get(
  "/export",
  asyncHandler(async (req, res) => {
    const userId = req.user.userId;
    const [user, goal, streak, checkIns, pointsLedger, friendships, challenges] = await Promise.all([
      User.findById(userId),
      Goal.findOne({ userId }),
      Streak.findOne({ userId }),
      CheckIn.find({ userId }).sort({ date: -1 }),
      PointsLedger.find({ userId }).sort({ createdAt: -1 }),
      Friendship.find({ $or: [{ requesterId: userId }, { addresseeId: userId }] }),
      Challenge.find({ $or: [{ creatorId: userId }, { opponentId: userId }] }),
    ]);

    return apiSuccess(res, {
      exportedAt: new Date().toISOString(),
      user: user ? user.toJSON() : null,
      goal,
      streak,
      checkIns,
      pointsLedger,
      friendshipsCount: friendships.length,
      challengesCount: challenges.length,
    });
  })
);

export default router;
