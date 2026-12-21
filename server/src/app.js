import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import { env } from "./config/env.js";
import { connectDatabase, isDbConnected } from "./config/db.js";
import { validateCsrf } from "./middleware/csrf.js";
import { errorHandler, apiError } from "./utils/http.js";
import { logger } from "./utils/logger.js";
import apiRoutes from "./routes/index.js";

async function ensureDatabaseConnected(req, res, next) {
  if (req.path === "/health" || isDbConnected()) {
    return next();
  }
  try {
    await connectDatabase();
    return next();
  } catch (err) {
    logger.error("MongoDB connection failed before request", {
      path: req.originalUrl,
      error: err instanceof Error ? err.message : String(err),
    });
    return apiError(
      res,
      "Database is temporarily unreachable. Please try again shortly.",
      503,
      "SERVICE_UNAVAILABLE"
    );
  }
}

export function createApp() {
  const app = express();
  const normalizedClientUrl = env.CLIENT_URL.replace(/\/+$/, "");

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(
    cors({
      origin: normalizedClientUrl,
      credentials: true,
    })
  );
  app.use(cookieParser());
  app.use(express.json({ limit: "1mb" }));
  app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));

  // Ensure MongoDB connection is ready in serverless / cold-start environments
  app.use("/api", ensureDatabaseConnected, validateCsrf, apiRoutes);

  // 404 handler for unknown API routes
  app.use("/api/*", (_req, res) => {
    return apiError(res, "API endpoint not found", 404, "NOT_FOUND");
  });

  // Centralized error handler
  app.use(errorHandler);

  return app;
}
