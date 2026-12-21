import { ForbiddenError } from "../utils/errors.js";
import { env } from "../config/env.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function validateCsrf(req, _res, next) {
  if (SAFE_METHODS.has(req.method)) return next();

  const origin = req.headers.origin;
  if (!origin) return next();

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = String(req.headers["x-forwarded-host"] || req.headers.host || "").toLowerCase();
    const clientHost = new URL(env.CLIENT_URL).host.toLowerCase();

    if (originHost === requestHost || originHost === clientHost) {
      return next();
    }
    return next(new ForbiddenError("Invalid request origin", undefined, "CSRF_FORBIDDEN"));
  } catch {
    return next(new ForbiddenError("Malformed request origin", undefined, "CSRF_FORBIDDEN"));
  }
}
