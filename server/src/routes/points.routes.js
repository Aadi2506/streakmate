import { Router } from "express";
import { z } from "zod";
import { User, PointsLedger } from "../models/index.js";
import { requireAuth } from "../middleware/auth.js";
import { apiSuccess, asyncHandler } from "../utils/http.js";
import { BadRequestError } from "../utils/errors.js";

const router = Router();

const spendSchema = z.object({
  amount: z.number().int().positive().max(1000).optional(),
  cost: z.number().int().positive().max(1000).optional(),
  item: z.string().max(100).optional(),
  itemType: z.string().max(50).optional(),
  itemId: z.string().max(100).optional(),
  description: z.string().max(200).optional(),
});

router.use(requireAuth);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const userId = req.user.userId;
    const [user, ledger] = await Promise.all([
      User.findById(userId).select("pointsBalance"),
      PointsLedger.find({ userId }).sort({ createdAt: -1 }).limit(50),
    ]);

    return apiSuccess(res, {
      balance: user?.pointsBalance ?? 0,
      ledger: ledger.map((entry) => ({
        id: String(entry._id),
        amount: entry.amount,
        reason: entry.reason,
        challengeId: entry.challengeId ? String(entry.challengeId) : null,
        createdAt: entry.createdAt.toISOString(),
      })),
    });
  })
);

router.post(
  "/spend",
  asyncHandler(async (req, res) => {
    const input = spendSchema.parse(req.body);
    const amount = input.amount ?? input.cost ?? 0;
    if (amount <= 0) {
      throw new BadRequestError("Spend amount must be positive");
    }

    const updated = await User.findOneAndUpdate(
      { _id: req.user.userId, pointsBalance: { $gte: amount } },
      { $inc: { pointsBalance: -amount } },
      { new: true }
    );

    if (!updated) {
      const current = await User.findById(req.user.userId).select("pointsBalance");
      throw new BadRequestError(
        `Insufficient points balance. Needed ${amount}, but currently have ${current?.pointsBalance ?? 0}.`,
        undefined,
        "INSUFFICIENT_POINTS"
      );
    }

    await PointsLedger.create({
      userId: req.user.userId,
      amount: -amount,
      reason: "COSMETIC_PURCHASE",
    });

    return apiSuccess(res, {
      success: true,
      newBalance: updated.pointsBalance,
      amountSpent: amount,
    });
  })
);

export default router;
