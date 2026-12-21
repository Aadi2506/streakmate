import bcrypt from "bcryptjs";
import { connectDatabase, disconnectDatabase } from "../config/db.js";
import {
  User,
  Goal,
  Streak,
  Friendship,
  Challenge,
  ChallengeResult,
  ChallengeReport,
  PointsLedger,
} from "../models/index.js";

const BCRYPT_ROUNDS = 12;

async function upsertUser({ email, name, passwordHash, role, pointsBalance, nickname }) {
  return User.findOneAndUpdate(
    { email },
    { $set: { name, passwordHash, role, pointsBalance, isActive: true, ...(nickname ? { nickname } : {}) } },
    { upsert: true, new: true }
  );
}

async function seed() {
  console.log("🌱 Starting StreakMates MongoDB seeding...");
  await connectDatabase();

  const userPasswordHash = await bcrypt.hash("Password123!", BCRYPT_ROUNDS);
  const adminPasswordHash = await bcrypt.hash("AdminSecure123!", BCRYPT_ROUNDS);

  const [aman, rohit, karan, admin] = await Promise.all([
    upsertUser({ email: "aman@college.edu", name: "Aman", nickname: "Aman_CS", passwordHash: userPasswordHash, role: "USER", pointsBalance: 135 }),
    upsertUser({ email: "rohit@college.edu", name: "Rohit", nickname: "Rohit_Hostel4", passwordHash: userPasswordHash, role: "USER", pointsBalance: 100 }),
    upsertUser({ email: "karan@college.edu", name: "Karan", nickname: "Karan_Fit", passwordHash: userPasswordHash, role: "USER", pointsBalance: 110 }),
    upsertUser({ email: "admin@streakmates.app", name: "Admin", passwordHash: adminPasswordHash, role: "ADMIN", pointsBalance: 500 }),
  ]);

  console.log(`   ✓ Users seeded (Aman, Rohit, Karan, Admin)`);

  await Promise.all([
    Goal.findOneAndUpdate(
      { userId: aman._id },
      { $set: { type: "QUIT", targetPerWeek: null }, $setOnInsert: { startDate: new Date(Date.now() - 14 * 86400000) } },
      { upsert: true }
    ),
    Goal.findOneAndUpdate(
      { userId: rohit._id },
      { $set: { type: "REDUCE", targetPerWeek: 2 }, $setOnInsert: { startDate: new Date(Date.now() - 10 * 86400000) } },
      { upsert: true }
    ),
  ]);

  const today = new Date();
  await Promise.all([
    Streak.findOneAndUpdate({ userId: aman._id }, { $set: { currentStreak: 14, bestStreak: 14, lastCheckInDate: today } }, { upsert: true }),
    Streak.findOneAndUpdate({ userId: rohit._id }, { $set: { currentStreak: 5, bestStreak: 10, lastCheckInDate: today } }, { upsert: true }),
    Streak.findOneAndUpdate({ userId: karan._id }, { $set: { currentStreak: 2, bestStreak: 7, lastCheckInDate: today } }, { upsert: true }),
  ]);

  await Promise.all([
    Friendship.findOneAndUpdate(
      { requesterId: aman._id, addresseeId: rohit._id },
      { $set: { status: "ACCEPTED" } },
      { upsert: true }
    ),
    Friendship.findOneAndUpdate(
      { requesterId: aman._id, addresseeId: karan._id },
      { $set: { status: "ACCEPTED" } },
      { upsert: true }
    ),
  ]);

  const startDate = new Date(Date.now() - 14 * 86400000);
  const endDate = new Date();

  const challenge = await Challenge.findOneAndUpdate(
    { seedKey: "seed-challenge-aman-rohit-14d" },
    {
      $set: {
        creatorId: aman._id,
        opponentId: rohit._id,
        durationDays: 14,
        stakePoints: 50,
        status: "COMPLETED",
        startDate,
        endDate,
        winnerId: aman._id,
        resultType: "WIN",
      },
    },
    { upsert: true, new: true }
  );

  await ChallengeResult.findOneAndUpdate(
    { challengeId: challenge._id },
    {
      $set: {
        winnerId: aman._id,
        creatorStreak: 14,
        opponentStreak: 5,
        creatorOnTrackDays: 14,
        opponentOnTrackDays: 13,
        pointsMoved: 100,
        creatorConfirmedAt: endDate,
        opponentConfirmedAt: endDate,
      },
    },
    { upsert: true }
  );

  await ChallengeReport.findOneAndUpdate(
    { challengeId: challenge._id },
    {
      $set: {
        generatedAt: endDate,
        summaryJson: {
          title: "Semester Sprint 14-Day Challenge",
          durationDays: 14,
          stakePerPlayer: 50,
          totalPool: 100,
          winner: { id: String(aman._id), name: "Aman", streak: 14, cleanDays: 14, rewardPoints: 100 },
          opponent: { id: String(rohit._id), name: "Rohit", streak: 5, cleanDays: 13, rewardPoints: 0 },
          completedAt: endDate.toISOString(),
          highlights: "Aman achieved a flawless 14-day clean streak. Rohit had an honorable 13 on-track days.",
        },
      },
    },
    { upsert: true }
  );

  const ledger = [
    { seedKey: "seed-pl-aman-1", userId: aman._id, amount: 100, reason: "WELCOME_BONUS" },
    { seedKey: "seed-pl-aman-2", userId: aman._id, amount: 30, reason: "STREAK_7_BONUS" },
    { seedKey: "seed-pl-aman-3", userId: aman._id, amount: 5, reason: "DAILY_CHECKIN" },
    { seedKey: "seed-pl-rohit-1", userId: rohit._id, amount: 100, reason: "WELCOME_BONUS" },
    { seedKey: "seed-pl-karan-1", userId: karan._id, amount: 100, reason: "WELCOME_BONUS" },
    { seedKey: "seed-pl-karan-2", userId: karan._id, amount: 10, reason: "DAILY_CHECKIN" },
    { seedKey: "seed-pl-admin-1", userId: admin._id, amount: 500, reason: "WELCOME_BONUS" },
  ];

  for (const item of ledger) {
    await PointsLedger.findOneAndUpdate({ seedKey: item.seedKey }, { $set: item }, { upsert: true });
  }

  console.log("🎉 MongoDB seed completed successfully!");
  await disconnectDatabase();
}

seed().catch(async (err) => {
  console.error("❌ MongoDB seed error:", err);
  await disconnectDatabase().catch(() => {});
  process.exit(1);
});
