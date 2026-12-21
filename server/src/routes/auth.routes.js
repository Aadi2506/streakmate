import { Router } from "express";
import { z } from "zod";
import { User, RefreshToken, PasswordResetToken, PointsLedger, Goal, Streak, CheckIn, Challenge } from "../models/index.js";
import { hashPassword, verifyPassword, dummyVerifyPassword } from "../utils/password.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/tokens.js";
import { setAuthCookies, clearAuthCookies, REFRESH_COOKIE_NAME } from "../utils/cookies.js";
import { generateRandomToken, generateUuid, hashSha256 } from "../utils/crypto.js";
import { rateLimiter, getClientIp } from "../utils/rateLimit.js";
import { apiSuccess, asyncHandler } from "../utils/http.js";
import { ConflictError, UnauthorizedError, TooManyRequestsError, BadRequestError } from "../utils/errors.js";
import { requireAuth } from "../middleware/auth.js";
import { env } from "../config/env.js";
import { logger } from "../utils/logger.js";

const router = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address").max(255),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password cannot exceed 72 characters")
    .regex(/[a-zA-Z]/, "Password must contain at least one letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

const forgotSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
});

const resetSchema = z.object({
  token: z.string().trim().min(10, "Invalid reset token"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72)
    .regex(/[a-zA-Z]/, "Password must contain at least one letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
});

function formatAuthUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    pointsBalance: user.pointsBalance,
    nickname: user.nickname ?? null,
    avatarKey: user.avatarKey || "default",
    anonymousMode: Boolean(user.anonymousMode),
    createdAt: user.createdAt.toISOString(),
  };
}

async function issueSessionTokens(user, req) {
  const familyId = generateUuid();
  const accessToken = await signAccessToken(String(user._id), user.role);
  const refreshToken = await signRefreshToken(String(user._id), familyId);
  const tokenHash = hashSha256(refreshToken);

  await RefreshToken.create({
    userId: user._id,
    tokenHash,
    familyId,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    userAgent: req.headers["user-agent"] || null,
    ip: getClientIp(req),
  });

  return { accessToken, refreshToken };
}

router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const ip = getClientIp(req);
    const rate = rateLimiter.check(`register:${ip}`, 10, 3600);
    if (!rate.allowed) {
      throw new TooManyRequestsError("Too many registration attempts. Please try again later.", rate.retryAfterSeconds);
    }

    const input = registerSchema.parse(req.body);
    const existing = await User.findOne({ email: input.email });
    if (existing) {
      throw new ConflictError("A user with this email address already exists");
    }

    const passwordHash = await hashPassword(input.password);
    const user = await User.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role: "USER",
      isActive: true,
      pointsBalance: 100,
    });

    await PointsLedger.create({
      userId: user._id,
      amount: 100,
      reason: "WELCOME_BONUS",
    });

    const { accessToken, refreshToken } = await issueSessionTokens(user, req);
    setAuthCookies(res, accessToken, refreshToken);
    return apiSuccess(res, { user: formatAuthUser(user) }, 201);
  })
);

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const ip = getClientIp(req);
    const input = loginSchema.parse(req.body);

    const rate = rateLimiter.check(`login:${ip}:${input.email}`, 8, 900);
    if (!rate.allowed) {
      throw new TooManyRequestsError("Too many login attempts. Please try again later.", rate.retryAfterSeconds);
    }

    const user = await User.findOne({ email: input.email });
    if (!user) {
      await dummyVerifyPassword(input.password);
      throw new UnauthorizedError("Invalid email or password", undefined, "INVALID_CREDENTIALS");
    }

    const match = await verifyPassword(input.password, user.passwordHash);
    if (!match) {
      throw new UnauthorizedError("Invalid email or password", undefined, "INVALID_CREDENTIALS");
    }

    if (!user.isActive) {
      throw new UnauthorizedError("Account is inactive. Please contact support.", undefined, "ACCOUNT_INACTIVE");
    }

    user.lastLoginAt = new Date();
    await user.save();

    const { accessToken, refreshToken } = await issueSessionTokens(user, req);
    setAuthCookies(res, accessToken, refreshToken);
    return apiSuccess(res, { user: formatAuthUser(user) });
  })
);

router.post(
  "/logout",
  asyncHandler(async (req, res) => {
    const rawRefresh = req.cookies?.[REFRESH_COOKIE_NAME];
    if (rawRefresh) {
      const tokenHash = hashSha256(rawRefresh);
      const stored = await RefreshToken.findOne({ tokenHash });
      if (stored && !stored.revokedAt) {
        await RefreshToken.updateMany({ familyId: stored.familyId, revokedAt: null }, { revokedAt: new Date() });
      }
    }
    clearAuthCookies(res);
    return apiSuccess(res, { message: "Successfully logged out" });
  })
);

router.post(
  "/refresh",
  asyncHandler(async (req, res) => {
    const rawRefresh = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!rawRefresh) {
      throw new UnauthorizedError("Refresh token missing", undefined, "NO_REFRESH_TOKEN");
    }

    const payload = await verifyRefreshToken(rawRefresh);
    if (!payload) {
      clearAuthCookies(res);
      throw new UnauthorizedError("Invalid or expired refresh token", undefined, "INVALID_REFRESH_TOKEN");
    }

    const tokenHash = hashSha256(rawRefresh);
    const stored = await RefreshToken.findOne({ tokenHash });
    if (!stored) {
      clearAuthCookies(res);
      throw new UnauthorizedError("Refresh token not found", undefined, "INVALID_REFRESH_TOKEN");
    }

    if (stored.revokedAt) {
      await RefreshToken.updateMany({ familyId: stored.familyId, revokedAt: null }, { revokedAt: new Date() });
      clearAuthCookies(res);
      throw new UnauthorizedError("Refresh token reuse detected. Please log in again.", undefined, "TOKEN_REUSE_DETECTED");
    }

    if (stored.expiresAt < new Date()) {
      clearAuthCookies(res);
      throw new UnauthorizedError("Refresh token expired", undefined, "REFRESH_TOKEN_EXPIRED");
    }

    const user = await User.findById(stored.userId);
    if (!user || !user.isActive) {
      clearAuthCookies(res);
      throw new UnauthorizedError("Account unavailable", undefined, "ACCOUNT_INACTIVE");
    }

    const newAccessToken = await signAccessToken(String(user._id), user.role);
    const newRefreshToken = await signRefreshToken(String(user._id), stored.familyId);
    const newHash = hashSha256(newRefreshToken);

    const newRecord = await RefreshToken.create({
      userId: user._id,
      tokenHash: newHash,
      familyId: stored.familyId,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      userAgent: req.headers["user-agent"] || null,
      ip: getClientIp(req),
    });

    stored.revokedAt = new Date();
    stored.replacedByTokenId = newRecord._id;
    await stored.save();

    setAuthCookies(res, newAccessToken, newRefreshToken);
    return apiSuccess(res, {
      message: "Tokens refreshed successfully",
      user: formatAuthUser(user),
    });
  })
);

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.userId);
    if (!user) throw new UnauthorizedError("User not found");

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

    const userPayload = {
      ...formatAuthUser(user),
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
      stats: {
        currentStreak: streak?.currentStreak ?? 0,
        bestStreak: streak?.bestStreak ?? 0,
        totalOnTrackDays,
        pointsBalance: user.pointsBalance,
        challengesPlayed,
        challengesWon,
      },
    };

    return apiSuccess(res, { user: userPayload });
  })
);

router.post(
  "/forgot-password",
  asyncHandler(async (req, res) => {
    const ip = getClientIp(req);
    const input = forgotSchema.parse(req.body);
    const rate = rateLimiter.check(`forgot-pwd:${ip}:${input.email}`, 5, 3600);
    if (!rate.allowed) {
      throw new TooManyRequestsError("Too many password reset requests.", rate.retryAfterSeconds);
    }

    const user = await User.findOne({ email: input.email });
    let resetLink;

    if (user && user.isActive) {
      await PasswordResetToken.updateMany({ userId: user._id, usedAt: null }, { usedAt: new Date() });
      const rawToken = generateRandomToken(32);
      const tokenHash = hashSha256(rawToken);
      await PasswordResetToken.create({
        userId: user._id,
        tokenHash,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      });
      resetLink = `${env.CLIENT_URL}/reset-password?token=${rawToken}`;
      logger.info("Password reset link generated", { email: input.email, resetLink });
    }

    const isDev = env.NODE_ENV !== "production";
    return apiSuccess(res, {
      message: "If an account exists with this email, a password reset link has been sent.",
      ...(isDev && resetLink ? { resetLink } : {}),
    });
  })
);

router.post(
  "/reset-password",
  asyncHandler(async (req, res) => {
    const ip = getClientIp(req);
    const rate = rateLimiter.check(`reset-pwd:${ip}`, 10, 3600);
    if (!rate.allowed) {
      throw new TooManyRequestsError("Too many reset attempts.", rate.retryAfterSeconds);
    }

    const input = resetSchema.parse(req.body);
    const tokenHash = hashSha256(input.token);
    const record = await PasswordResetToken.findOne({ tokenHash });

    if (!record || record.usedAt || record.expiresAt < new Date()) {
      throw new BadRequestError("Invalid or expired password reset token");
    }

    const passwordHash = await hashPassword(input.newPassword);
    await User.findByIdAndUpdate(record.userId, { passwordHash });
    record.usedAt = new Date();
    await record.save();
    await RefreshToken.updateMany({ userId: record.userId, revokedAt: null }, { revokedAt: new Date() });

    return apiSuccess(res, {
      message: "Password has been reset successfully. Please log in with your new password.",
    });
  })
);

export default router;
