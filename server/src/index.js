import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase, disconnectDatabase } from "./config/db.js";
import { logger } from "./utils/logger.js";

async function startServer() {
  const app = createApp();

  try {
    await connectDatabase();
  } catch (err) {
    logger.error("Initial MongoDB connection failed (check server/.env MONGODB_URI)", {
      error: err.message,
    });
  }

  const server = app.listen(env.PORT, () => {
    logger.info(`StreakMates Express API listening on http://localhost:${env.PORT}`);
  });

  const shutdown = async (signal) => {
    logger.info(`Received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

startServer();
