import { ACCESS_COOKIE_NAME } from "../utils/cookies.js";
import { verifyAccessToken } from "../utils/tokens.js";
import { UnauthorizedError, ForbiddenError } from "../utils/errors.js";

function extractToken(req) {
  const cookieToken = req.cookies?.[ACCESS_COOKIE_NAME];
  if (cookieToken) return cookieToken;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export async function optionalAuth(req, _res, next) {
  try {
    const token = extractToken(req);
    req.user = token ? await verifyAccessToken(token) : null;
  } catch {
    req.user = null;
  }
  next();
}

export async function requireAuth(req, _res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      throw new UnauthorizedError("Authentication required", undefined, "UNAUTHORIZED");
    }
    const payload = await verifyAccessToken(token);
    if (!payload) {
      throw new UnauthorizedError("Access token expired or invalid", undefined, "TOKEN_EXPIRED");
    }
    req.user = payload;
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireAdmin(req, res, next) {
  await requireAuth(req, res, (err) => {
    if (err) return next(err);
    if (!req.user || req.user.role !== "ADMIN") {
      return next(new ForbiddenError("Admin access required", undefined, "FORBIDDEN"));
    }
    return next();
  });
}
