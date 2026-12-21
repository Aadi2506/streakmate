import { createApp } from "../server/src/app.js";
import { connectDatabase } from "../server/src/config/db.js";
import { logger } from "../server/src/utils/logger.js";

const app = createApp();

export default async function handler(req, res) {
  try {
    await connectDatabase();
  } catch (err) {
    logger.error("MongoDB connection failed in serverless handler", {
      error: err.message,
    });
    return res.status(503).json({
      success: false,
      error: {
        code: "DB_UNAVAILABLE",
        message: "Database connection unavailable. Please try again shortly.",
      },
    });
  }

  return app(req, res);
}
