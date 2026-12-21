import { ZodError } from "zod";
import { AppError, ConflictError } from "./errors.js";
import { logger } from "./logger.js";

export function apiSuccess(res, data, status = 200) {
  return res.status(status).json({
    success: true,
    data,
  });
}

export function apiError(res, message, statusCode = 500, code = "INTERNAL_SERVER_ERROR", details) {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    },
  });
}

export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    if (err.code === "TOO_MANY_REQUESTS" && typeof err.retryAfter === "number") {
      res.set("Retry-After", String(err.retryAfter));
    }
    return apiError(res, err.message, err.statusCode, err.code, err.details);
  }

  if (err instanceof ZodError) {
    const issues = err.issues.map((i) => ({
      field: i.path.join("."),
      message: i.message,
    }));
    return apiError(res, "Validation failed", 400, "VALIDATION_ERROR", issues);
  }

  // MongoDB duplicate key error
  if (err && err.code === 11000) {
    const fields = Object.keys(err.keyPattern || {}).join(", ") || "field";
    const conflict = new ConflictError(`A resource with this ${fields} already exists`);
    return apiError(res, conflict.message, conflict.statusCode, conflict.code);
  }

  // Mongoose invalid ObjectId / CastError
  if (err && err.name === "CastError") {
    return apiError(res, "Invalid resource identifier format", 400, "INVALID_ID");
  }

  // Mongoose connectivity / server selection errors
  if (
    err &&
    (err.name === "MongooseServerSelectionError" ||
      err.name === "MongoNetworkError" ||
      err.name === "MongoNotConnectedError")
  ) {
    logger.error("MongoDB connectivity error", { error: err.message });
    return apiError(
      res,
      "Database is temporarily unreachable. Please verify MONGODB_URI and try again.",
      503,
      "SERVICE_UNAVAILABLE"
    );
  }

  logger.error("Unhandled server exception", {
    error: err instanceof Error ? err.message : String(err),
  });

  return apiError(res, "An unexpected server error occurred. Please try again.", 500, "INTERNAL_SERVER_ERROR");
}
