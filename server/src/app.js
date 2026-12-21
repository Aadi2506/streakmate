import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import { env } from "./config/env.js";
import { validateCsrf } from "./middleware/csrf.js";
import { errorHandler, apiError } from "./utils/http.js";
import apiRoutes from "./routes/index.js";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true,
    })
  );
  app.use(cookieParser());
  app.use(express.json({ limit: "1mb" }));
  app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));

  // CSRF Origin validation on state-changing API requests
  app.use("/api", validateCsrf, apiRoutes);

  // 404 handler for unknown API routes
  app.use("/api/*", (_req, res) => {
    return apiError(res, "API endpoint not found", 404, "NOT_FOUND");
  });

  // Centralized error handler
  app.use(errorHandler);

  return app;
}
