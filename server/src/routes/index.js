import { Router } from "express";
import healthRoutes from "./health.routes.js";
import authRoutes from "./auth.routes.js";
import usersRoutes from "./users.routes.js";
import checkinsRoutes from "./checkins.routes.js";
import streakRoutes from "./streak.routes.js";
import friendsRoutes from "./friends.routes.js";
import challengesRoutes from "./challenges.routes.js";
import pointsRoutes from "./points.routes.js";
import adminRoutes from "./admin.routes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/users", usersRoutes);
router.use("/checkins", checkinsRoutes);
router.use("/streak", streakRoutes);
router.use("/friends", friendsRoutes);
router.use("/challenges", challengesRoutes);
router.use("/points", pointsRoutes);
router.use("/admin", adminRoutes);

export default router;
