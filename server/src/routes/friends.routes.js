import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { User, Friendship, Streak, CheckIn, PointsLedger } from "../models/index.js";
import { requireAuth } from "../middleware/auth.js";
import { parseDate } from "../utils/dates.js";
import { apiSuccess, asyncHandler } from "../utils/http.js";
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from "../utils/errors.js";

const router = Router();

const sendRequestSchema = z.object({
  targetEmailOrId: z.string().trim().min(1).max(255),
});

const updateFriendshipSchema = z.object({
  friendshipId: z.string().trim().min(1).max(100),
  action: z.enum(["ACCEPT", "DECLINE", "REMOVE", "BLOCK"]),
});

const cheerSchema = z.object({
  friendId: z.string().trim().min(1).max(100),
  emoji: z.string().trim().min(1).max(8),
});

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function findUserByIdentifier(identifier) {
  const trimmed = identifier.trim();
  const conditions = [
    { email: { $regex: new RegExp(`^${escapeRegex(trimmed)}$`, "i") } },
    { nickname: { $regex: new RegExp(`^${escapeRegex(trimmed)}$`, "i") } },
  ];
  if (mongoose.Types.ObjectId.isValid(trimmed)) {
    conditions.unshift({ _id: trimmed });
  }
  return User.findOne({ isActive: true, $or: conditions });
}

router.use(requireAuth);

// GET /api/friends
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const userId = req.user.userId;
    const today = parseDate();

    const friendships = await Friendship.find({
      $or: [{ requesterId: userId }, { addresseeId: userId }],
    })
      .populate("requesterId", "name nickname lastLoginAt")
      .populate("addresseeId", "name nickname lastLoginAt")
      .sort({ updatedAt: -1 });

    const friendUserIds = friendships.map((f) => {
      const isReq = String(f.requesterId._id) === userId;
      return isReq ? f.addresseeId._id : f.requesterId._id;
    });

    const [streaks, todayCheckIns] = await Promise.all([
      Streak.find({ userId: { $in: friendUserIds } }),
      CheckIn.find({ userId: { $in: friendUserIds }, date: today }),
    ]);

    const streakMap = new Map(streaks.map((s) => [String(s.userId), s.currentStreak]));
    const checkInMap = new Map(todayCheckIns.map((c) => [String(c.userId), c.status]));

    const result = friendships.map((f) => {
      const isRequester = String(f.requesterId._id) === userId;
      const friend = isRequester ? f.addresseeId : f.requesterId;
      const fid = String(friend._id);
      const todayStatus = checkInMap.get(fid);

      return {
        id: fid,
        friendshipId: String(f._id),
        name: friend.name,
        nickname: friend.nickname ?? null,
        status: f.status,
        isRequester,
        currentStreak: streakMap.get(fid) ?? 0,
        statusToday: todayStatus === "ON_TRACK" ? "ON_TRACK" : todayStatus === "SLIPPED" ? "SLIPPED" : "PENDING",
        lastActive: friend.lastLoginAt ? friend.lastLoginAt.toISOString() : undefined,
      };
    });

    return apiSuccess(res, result);
  })
);

// GET /api/friends/search?q=...
router.get(
  "/search",
  asyncHandler(async (req, res) => {
    const userId = req.user.userId;
    const q = String(req.query.q || "").trim().slice(0, 100);

    const filter = {
      _id: { $ne: userId },
      isActive: true,
    };

    if (q.length > 0) {
      const rx = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ name: rx }, { nickname: rx }, { email: rx }];
    }

    const users = await User.find(filter).select("name nickname email").sort({ name: 1 }).limit(15);
    const ids = users.map((u) => u._id);

    const [streaks, relations] = await Promise.all([
      Streak.find({ userId: { $in: ids } }),
      Friendship.find({
        $or: [
          { requesterId: userId, addresseeId: { $in: ids } },
          { addresseeId: userId, requesterId: { $in: ids } },
        ],
      }),
    ]);

    const streakMap = new Map(streaks.map((s) => [String(s.userId), s.currentStreak]));
    const relationMap = new Map();
    for (const rel of relations) {
      const otherId = String(rel.requesterId) === userId ? String(rel.addresseeId) : String(rel.requesterId);
      relationMap.set(otherId, rel);
    }

    return apiSuccess(
      res,
      users.map((u) => {
        const uid = String(u._id);
        const rel = relationMap.get(uid);
        return {
          id: uid,
          name: u.name,
          nickname: u.nickname ?? null,
          email: u.email,
          currentStreak: streakMap.get(uid) ?? 0,
          friendshipId: rel ? String(rel._id) : null,
          friendshipStatus: rel ? rel.status : null,
          isRequester: rel ? String(rel.requesterId) === userId : false,
        };
      })
    );
  })
);

// POST /api/friends/request
router.post(
  "/request",
  asyncHandler(async (req, res) => {
    const userId = req.user.userId;
    const input = sendRequestSchema.parse(req.body);

    const target = await findUserByIdentifier(input.targetEmailOrId);
    if (!target) {
      throw new NotFoundError("Target user not found");
    }

    const targetId = String(target._id);
    if (targetId === userId) {
      throw new BadRequestError("Cannot send friend request to yourself");
    }

    const existing = await Friendship.findOne({
      $or: [
        { requesterId: userId, addresseeId: targetId },
        { requesterId: targetId, addresseeId: userId },
      ],
    });

    if (existing) {
      if (existing.status === "BLOCKED") {
        throw new ForbiddenError("Cannot send friend request to this user");
      }
      if (existing.status === "ACCEPTED") {
        throw new ConflictError("You are already friends with this user");
      }
      if (existing.status === "PENDING") {
        throw new ConflictError("A friend request between you is already pending");
      }
      // Re-open declined request
      existing.status = "PENDING";
      existing.requesterId = userId;
      existing.addresseeId = targetId;
      await existing.save();
      return apiSuccess(res, { friendshipId: String(existing._id), status: existing.status }, 201);
    }

    const created = await Friendship.create({
      requesterId: userId,
      addresseeId: targetId,
      status: "PENDING",
    });

    return apiSuccess(res, { friendshipId: String(created._id), status: created.status }, 201);
  })
);

// POST /api/friends/update
router.post(
  "/update",
  asyncHandler(async (req, res) => {
    const userId = req.user.userId;
    const input = updateFriendshipSchema.parse(req.body);

    const friendship = await Friendship.findById(input.friendshipId);
    if (!friendship) {
      throw new NotFoundError("Friendship not found");
    }

    const isReq = String(friendship.requesterId) === userId;
    const isAddr = String(friendship.addresseeId) === userId;
    if (!isReq && !isAddr) {
      throw new ForbiddenError("You are not a participant in this friendship");
    }

    if (input.action === "ACCEPT") {
      if (!isAddr) throw new ForbiddenError("Only the recipient can accept a friend request");
      if (friendship.status !== "PENDING") throw new BadRequestError("Friendship request is not pending");
      friendship.status = "ACCEPTED";
      await friendship.save();
      return apiSuccess(res, { success: true, status: "ACCEPTED" });
    }

    if (input.action === "DECLINE") {
      if (!isAddr) throw new ForbiddenError("Only the recipient can decline a friend request");
      if (friendship.status !== "PENDING") throw new BadRequestError("Friendship request is not pending");
      friendship.status = "DECLINED";
      await friendship.save();
      return apiSuccess(res, { success: true, status: "DECLINED" });
    }

    if (input.action === "REMOVE") {
      await Friendship.findByIdAndDelete(friendship._id);
      return apiSuccess(res, { success: true });
    }

    friendship.status = "BLOCKED";
    await friendship.save();
    return apiSuccess(res, { success: true, status: "BLOCKED" });
  })
);

// POST /api/friends/cheer
router.post(
  "/cheer",
  asyncHandler(async (req, res) => {
    const userId = req.user.userId;
    const input = cheerSchema.parse(req.body);

    if (userId === input.friendId) {
      throw new BadRequestError("Cannot cheer yourself");
    }

    const friendship = await Friendship.findOne({
      status: "ACCEPTED",
      $or: [
        { requesterId: userId, addresseeId: input.friendId },
        { requesterId: input.friendId, addresseeId: userId },
      ],
    });
    if (!friendship) {
      throw new BadRequestError("You can only cheer accepted friends");
    }

    await PointsLedger.create({
      userId,
      amount: 2,
      reason: "FRIEND_CHEER",
    });

    const updated = await User.findByIdAndUpdate(userId, { $inc: { pointsBalance: 2 } }, { new: true });

    return apiSuccess(res, {
      success: true,
      pointsAwarded: 2,
      newBalance: updated?.pointsBalance ?? 0,
    });
  })
);

export default router;
