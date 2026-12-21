import { Router } from "express";
import mongoose from "mongoose";
import { isDbConnected } from "../config/db.js";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    if (!isDbConnected()) {
      return res.status(503).json({
        status: "error",
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        error: "Database not connected",
      });
    }
    await mongoose.connection.db.admin().ping();
    return res.status(200).json({
      status: "ok",
      database: "mongodb",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  } catch {
    return res.status(503).json({
      status: "error",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      error: "Database unreachable",
    });
  }
});

export default router;
