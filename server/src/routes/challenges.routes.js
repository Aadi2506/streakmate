import { Router } from "express";
import { z } from "zod";
import {
  User,
  Friendship,
  CheckIn,
  Challenge,
  ChallengeResult,
  ChallengeReport,
  PointsLedger,
} from "../models/index.js";
import { requireAuth } from "../middleware/auth.js";
import { parseDate, formatDate } from "../utils/dates.js";
import { determineChallengeWinner, calculateCheckInsStats } from "../utils/challengeRules.js";
import { apiSuccess, asyncHandler } from "../utils/http.js";
import { BadRequestError, ForbiddenError, NotFoundError, UnauthorizedError } from "../utils/errors.js";
import { env } from "../config/env.js";

const router = Router();

const createChallengeSchema = z.object({
  opponentId: z.string().trim().min(1),
  durationDays: z.union([z.literal(7), z.literal(14), z.literal(30)]),
  stakePoints: z.number().int().min(10).max(100),
  ageConfirmed: z.boolean().optional(),
});

const respondSchema = z.object({
  action: z.enum(["ACCEPT", "DECLINE", "CANCEL"]),
});

const confirmSchema = z.object({
  action: z.enum(["CONFIRM", "DISPUTE"]),
  disputeReason: z.string().trim().max(300).optional(),
});

async function serializeChallenge(ch, includeCheckIns = true) {
  const [result, report] = await Promise.all([
    ChallengeResult.findOne({ challengeId: ch._id }),
    ChallengeReport.findOne({ challengeId: ch._id }),
  ]);

  let creatorCheckIns = [];
  let opponentCheckIns = [];

  if (includeCheckIns && ch.startDate && ch.endDate) {
    const [cCheckIns, oCheckIns] = await Promise.all([
      CheckIn.find({
        userId: ch.creatorId._id || ch.creatorId,
        date: { $gte: ch.startDate, $lte: ch.endDate },
      }).sort({ date: 1 }),
      CheckIn.find({
        userId: ch.opponentId._id || ch.opponentId,
        date: { $gte: ch.startDate, $lte: ch.endDate },
      }).sort({ date: 1 }),
    ]);
    creatorCheckIns = cCheckIns.map((c) => ({ date: formatDate(c.date), status: c.status }));
    opponentCheckIns = oCheckIns.map((c) => ({ date: formatDate(c.date), status: c.status }));
  }

  return {
    id: String(ch._id),
    creatorId: String(ch.creatorId._id || ch.creatorId),
    creatorName: ch.creatorId.name || "Student",
    opponentId: String(ch.opponentId._id || ch.opponentId),
    opponentName: ch.opponentId.name || "Opponent",
    durationDays: ch.durationDays,
    stakePoints: ch.stakePoints,
    poolPoints: ch.stakePoints * 2,
    status: ch.status,
    startDate: ch.startDate ? ch.startDate.toISOString() : null,
    endDate: ch.endDate ? ch.endDate.toISOString() : null,
    winnerId: ch.winnerId ? String(ch.winnerId) : null,
    resultType: ch.resultType || null,
    creatorCheckIns,
    opponentCheckIns,
    result: result
      ? {
          winnerId: result.winnerId ? String(result.winnerId) : null,
          creatorStreak: result.creatorStreak,
          opponentStreak: result.opponentStreak,
          creatorOnTrackDays: result.creatorOnTrackDays,
          opponentOnTrackDays: result.opponentOnTrackDays,
          pointsMoved: result.pointsMoved,
          creatorConfirmedAt: result.creatorConfirmedAt ? result.creatorConfirmedAt.toISOString() : null,
          opponentConfirmedAt: result.opponentConfirmedAt ? result.opponentConfirmedAt.toISOString() : null,
        }
      : null,
    report: report
      ? {
          generatedAt: report.generatedAt.toISOString(),
          summaryJson: report.summaryJson,
        }
      : null,
  };
}

async function completeChallengeById(challengeId) {
  const ch = await Challenge.findById(challengeId)
    .populate("creatorId", "name")
    .populate("opponentId", "name");
  if (!ch) throw new NotFoundError("Challenge not found");

  if (ch.status === "COMPLETED") {
    const [existingResult, existingReport] = await Promise.all([
      ChallengeResult.findOne({ challengeId: ch._id }),
      ChallengeReport.findOne({ challengeId: ch._id }),
    ]);
    return {
      winnerId: ch.winnerId ? String(ch.winnerId) : null,
      pointsMoved: existingResult?.pointsMoved ?? ch.stakePoints * 2,
      streaks: {
        creator: existingResult?.creatorStreak ?? 0,
        opponent: existingResult?.opponentStreak ?? 0,
      },
      reportId: existingReport ? String(existingReport._id) : "",
    };
  }

  if (ch.status !== "ACTIVE") {
    throw new BadRequestError(`Cannot complete challenge in status ${ch.status}`);
  }

  // Atomically claim completion right to guarantee single payout
  const claimed = await Challenge.findOneAndUpdate(
    { _id: ch._id, status: "ACTIVE" },
    { $set: { status: "COMPLETED" } },
    { new: true }
  );
  if (!claimed) {
    // Another request already completed it concurrently
    const [existingResult, existingReport] = await Promise.all([
      ChallengeResult.findOne({ challengeId: ch._id }),
      ChallengeReport.findOne({ challengeId: ch._id }),
    ]);
    const latest = await Challenge.findById(ch._id);
    return {
      winnerId: latest?.winnerId ? String(latest.winnerId) : null,
      pointsMoved: existingResult?.pointsMoved ?? ch.stakePoints * 2,
      streaks: {
        creator: existingResult?.creatorStreak ?? 0,
        opponent: existingResult?.opponentStreak ?? 0,
      },
      reportId: existingReport ? String(existingReport._id) : "",
    };
  }

  const startDate = ch.startDate || parseDate();
  const endDate = ch.endDate || new Date();

  const [cCheckIns, oCheckIns] = await Promise.all([
    CheckIn.find({ userId: ch.creatorId._id, date: { $gte: startDate, $lte: endDate } }).sort({ date: 1 }),
    CheckIn.find({ userId: ch.opponentId._id, date: { $gte: startDate, $lte: endDate } }).sort({ date: 1 }),
  ]);

  const creatorStats = calculateCheckInsStats(cCheckIns, ch.durationDays);
  const opponentStats = calculateCheckInsStats(oCheckIns, ch.durationDays);

  const outcome = determineChallengeWinner(
    { userId: String(ch.creatorId._id), ...creatorStats },
    { userId: String(ch.opponentId._id), ...opponentStats }
  );

  const totalPool = ch.stakePoints * 2;
  const isDraw = outcome.resultType === "DRAW";

  if (!isDraw && outcome.winnerId) {
    await User.findByIdAndUpdate(outcome.winnerId, { $inc: { pointsBalance: totalPool } });
    await PointsLedger.create({
      userId: outcome.winnerId,
      amount: totalPool,
      reason: "CHALLENGE_WIN_POOL",
      challengeId: ch._id,
    });
  } else {
    await Promise.all([
      User.findByIdAndUpdate(ch.creatorId._id, { $inc: { pointsBalance: ch.stakePoints } }),
      User.findByIdAndUpdate(ch.opponentId._id, { $inc: { pointsBalance: ch.stakePoints } }),
      PointsLedger.create({
        userId: ch.creatorId._id,
        amount: ch.stakePoints,
        reason: "CHALLENGE_DRAW_REFUND",
        challengeId: ch._id,
      }),
      PointsLedger.create({
        userId: ch.opponentId._id,
        amount: ch.stakePoints,
        reason: "CHALLENGE_DRAW_REFUND",
        challengeId: ch._id,
      }),
    ]);
  }

  await Challenge.findByIdAndUpdate(ch._id, {
    $set: {
      winnerId: outcome.winnerId || null,
      resultType: outcome.resultType,
    },
  });

  await ChallengeResult.create({
    challengeId: ch._id,
    winnerId: outcome.winnerId || null,
    creatorStreak: creatorStats.streak,
    opponentStreak: opponentStats.streak,
    creatorOnTrackDays: creatorStats.onTrackDays,
    opponentOnTrackDays: opponentStats.onTrackDays,
    pointsMoved: totalPool,
  });

  const summary = {
    challengeId: String(ch._id),
    title: `${ch.creatorId.name} vs ${ch.opponentId.name} (${ch.durationDays}d)`,
    durationDays: ch.durationDays,
    stakePoints: ch.stakePoints,
    poolPoints: totalPool,
    winnerId: outcome.winnerId,
    resultType: outcome.resultType,
    winReason: outcome.winReason,
    creator: { id: String(ch.creatorId._id), name: ch.creatorId.name, ...creatorStats },
    opponent: { id: String(ch.opponentId._id), name: ch.opponentId.name, ...opponentStats },
    pointsMoved: totalPool,
    completedAt: new Date().toISOString(),
  };

  const report = await ChallengeReport.create({
    challengeId: ch._id,
    summaryJson: summary,
  });

  return {
    winnerId: outcome.winnerId,
    pointsMoved: totalPool,
    streaks: { creator: creatorStats.streak, opponent: opponentStats.streak },
    reportId: String(report._id),
  };
}

// POST /api/challenges/cron (cron secret or admin)
router.post(
  "/cron",
  asyncHandler(async (req, res) => {
    const authHeader = req.headers.authorization;
    const xSecret = req.headers["x-cron-secret"];
    const hasSecret =
      authHeader === `Bearer ${env.CRON_SECRET}` || xSecret === env.CRON_SECRET;

    if (!hasSecret) {
      throw new UnauthorizedError("Unauthorized to trigger challenge cron");
    }

    const expired = await Challenge.find({
      status: "ACTIVE",
      endDate: { $lte: new Date() },
    });

    const challengeIds = [];
    for (const ch of expired) {
      try {
        await completeChallengeById(ch._id);
        challengeIds.push(String(ch._id));
      } catch {
        // continue processing remaining
      }
    }

    return apiSuccess(res, { completedCount: challengeIds.length, challengeIds });
  })
);

router.use(requireAuth);

// GET /api/challenges
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const userId = req.user.userId;
    const challenges = await Challenge.find({
      $or: [{ creatorId: userId }, { opponentId: userId }],
    })
      .populate("creatorId", "name")
      .populate("opponentId", "name")
      .sort({ createdAt: -1 });

    const serialized = await Promise.all(challenges.map((ch) => serializeChallenge(ch, true)));
    return apiSuccess(res, serialized);
  })
);

// POST /api/challenges
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const creatorId = req.user.userId;
    const input = createChallengeSchema.parse(req.body);

    if (creatorId === input.opponentId) {
      throw new BadRequestError("Cannot challenge yourself");
    }

    const friendship = await Friendship.findOne({
      status: "ACCEPTED",
      $or: [
        { requesterId: creatorId, addresseeId: input.opponentId },
        { requesterId: input.opponentId, addresseeId: creatorId },
      ],
    });
    if (!friendship) {
      throw new BadRequestError("Opponent must be an accepted friend");
    }

    const opponent = await User.findById(input.opponentId).select("pointsBalance");
    if (!opponent || opponent.pointsBalance < input.stakePoints) {
      throw new BadRequestError("Opponent does not have enough points for this stake");
    }

    // Atomically reserve creator stake in virtual escrow
    const deducted = await User.findOneAndUpdate(
      { _id: creatorId, pointsBalance: { $gte: input.stakePoints } },
      { $inc: { pointsBalance: -input.stakePoints } },
      { new: true }
    );
    if (!deducted) {
      throw new BadRequestError("You do not have enough points for this stake");
    }

    const created = await Challenge.create({
      creatorId,
      opponentId: input.opponentId,
      durationDays: input.durationDays,
      stakePoints: input.stakePoints,
      status: "PENDING",
    });

    await PointsLedger.create({
      userId: creatorId,
      amount: -input.stakePoints,
      reason: "CHALLENGE_STAKE_LOCK",
      challengeId: created._id,
    });

    const populated = await Challenge.findById(created._id)
      .populate("creatorId", "name")
      .populate("opponentId", "name");

    return apiSuccess(res, await serializeChallenge(populated, false), 201);
  })
);

// GET /api/challenges/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const ch = await Challenge.findById(req.params.id)
      .populate("creatorId", "name")
      .populate("opponentId", "name");
    if (!ch) throw new NotFoundError("Challenge not found");

    const uid = req.user.userId;
    if (String(ch.creatorId._id) !== uid && String(ch.opponentId._id) !== uid && req.user.role !== "ADMIN") {
      throw new ForbiddenError("You are not a participant in this challenge");
    }

    return apiSuccess(res, await serializeChallenge(ch, true));
  })
);

// POST /api/challenges/:id/respond
router.post(
  "/:id/respond",
  asyncHandler(async (req, res) => {
    const userId = req.user.userId;
    const input = respondSchema.parse(req.body);

    const ch = await Challenge.findById(req.params.id);
    if (!ch) throw new NotFoundError("Challenge not found");
    if (ch.status !== "PENDING") throw new BadRequestError("Challenge is no longer pending");

    const isCreator = String(ch.creatorId) === userId;
    const isOpponent = String(ch.opponentId) === userId;

    if (input.action === "ACCEPT") {
      if (!isOpponent) throw new ForbiddenError("Only the opponent can accept this challenge");

      const deducted = await User.findOneAndUpdate(
        { _id: userId, pointsBalance: { $gte: ch.stakePoints } },
        { $inc: { pointsBalance: -ch.stakePoints } },
        { new: true }
      );
      if (!deducted) {
        throw new BadRequestError("You do not have enough points for stake");
      }

      const today = parseDate();
      const endDate = new Date(today.getTime() + ch.durationDays * 24 * 60 * 60 * 1000);

      const activated = await Challenge.findOneAndUpdate(
        { _id: ch._id, status: "PENDING" },
        { $set: { status: "ACTIVE", startDate: today, endDate } },
        { new: true }
      );

      if (!activated) {
        // Refund opponent immediately if challenge was cancelled concurrently
        await User.findByIdAndUpdate(userId, { $inc: { pointsBalance: ch.stakePoints } });
        throw new BadRequestError("Challenge is no longer pending");
      }

      await PointsLedger.create({
        userId,
        amount: -ch.stakePoints,
        reason: "CHALLENGE_STAKE_LOCK",
        challengeId: ch._id,
      });

      const populated = await Challenge.findById(activated._id)
        .populate("creatorId", "name")
        .populate("opponentId", "name");
      return apiSuccess(res, await serializeChallenge(populated, true));
    }

    if (input.action === "DECLINE" && !isOpponent) {
      throw new ForbiddenError("Only the opponent can decline this challenge");
    }
    if (input.action === "CANCEL" && !isCreator) {
      throw new ForbiddenError("Only the creator can cancel this challenge");
    }

    const cancelled = await Challenge.findOneAndUpdate(
      { _id: ch._id, status: "PENDING" },
      { $set: { status: "CANCELLED" } },
      { new: true }
    );
    if (!cancelled) throw new BadRequestError("Challenge is no longer pending");

    // Refund creator's reserved stake if locked
    const lockEntry = await PointsLedger.findOne({
      userId: ch.creatorId,
      challengeId: ch._id,
      reason: "CHALLENGE_STAKE_LOCK",
    });
    if (lockEntry) {
      await User.findByIdAndUpdate(ch.creatorId, { $inc: { pointsBalance: ch.stakePoints } });
      await PointsLedger.create({
        userId: ch.creatorId,
        amount: ch.stakePoints,
        reason: "CHALLENGE_DRAW_REFUND",
        challengeId: ch._id,
      });
    }

    return apiSuccess(res, { id: String(cancelled._id), status: "CANCELLED" });
  })
);

// POST /api/challenges/:id/complete
router.post(
  "/:id/complete",
  asyncHandler(async (req, res) => {
    const ch = await Challenge.findById(req.params.id);
    if (!ch) throw new NotFoundError("Challenge not found");

    const uid = req.user.userId;
    if (String(ch.creatorId) !== uid && String(ch.opponentId) !== uid && req.user.role !== "ADMIN") {
      throw new ForbiddenError("You are not a participant in this challenge");
    }

    const outcome = await completeChallengeById(ch._id);
    return apiSuccess(res, outcome);
  })
);

// POST /api/challenges/:id/confirm
router.post(
  "/:id/confirm",
  asyncHandler(async (req, res) => {
    const input = confirmSchema.parse(req.body);
    const ch = await Challenge.findById(req.params.id);
    if (!ch) throw new NotFoundError("Challenge not found");

    const uid = req.user.userId;
    const isCreator = String(ch.creatorId) === uid;
    const isOpponent = String(ch.opponentId) === uid;
    if (!isCreator && !isOpponent) {
      throw new ForbiddenError("You are not a participant in this challenge");
    }

    if (ch.status !== "COMPLETED" && ch.status !== "DISPUTED") {
      throw new BadRequestError("Challenge result is not yet available for confirmation");
    }

    if (input.action === "CONFIRM") {
      await ChallengeResult.findOneAndUpdate(
        { challengeId: ch._id },
        { $set: isCreator ? { creatorConfirmedAt: new Date() } : { opponentConfirmedAt: new Date() } }
      );
      return apiSuccess(res, { success: true, confirmed: true });
    }

    await Challenge.findByIdAndUpdate(ch._id, { $set: { status: "DISPUTED" } });
    const report = await ChallengeReport.findOne({ challengeId: ch._id });
    if (report) {
      report.summaryJson = {
        ...(report.summaryJson || {}),
        dispute: {
          disputedBy: uid,
          disputedAt: new Date().toISOString(),
          reason: input.disputeReason || "No reason provided",
        },
      };
      await report.save();
    }

    return apiSuccess(res, { success: true, disputed: true });
  })
);

// GET /api/challenges/:id/report
router.get(
  "/:id/report",
  asyncHandler(async (req, res) => {
    const ch = await Challenge.findById(req.params.id);
    if (!ch) throw new NotFoundError("Challenge not found");

    const uid = req.user.userId;
    if (String(ch.creatorId) !== uid && String(ch.opponentId) !== uid && req.user.role !== "ADMIN") {
      throw new ForbiddenError("Only challenge participants can read this report");
    }

    const report = await ChallengeReport.findOne({ challengeId: ch._id });
    if (!report) throw new NotFoundError("Report not yet generated for this challenge");

    return apiSuccess(res, report.summaryJson);
  })
);

export default router;
