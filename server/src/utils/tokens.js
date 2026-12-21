import { SignJWT, jwtVerify } from "jose";
import { env } from "../config/env.js";

const enc = new TextEncoder();

export async function signAccessToken(userId, role) {
  return new SignJWT({ sub: String(userId), role, type: "access" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(env.ACCESS_TOKEN_TTL)
    .sign(enc.encode(env.JWT_ACCESS_SECRET));
}

export async function signRefreshToken(userId, familyId) {
  return new SignJWT({ sub: String(userId), familyId, type: "refresh" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(env.REFRESH_TOKEN_TTL)
    .sign(enc.encode(env.JWT_REFRESH_SECRET));
}

export async function verifyAccessToken(token) {
  try {
    const { payload } = await jwtVerify(token, enc.encode(env.JWT_ACCESS_SECRET));
    if (payload.type !== "access" || !payload.sub) return null;
    return { userId: payload.sub, role: payload.role || "USER" };
  } catch {
    return null;
  }
}

export async function verifyRefreshToken(token) {
  try {
    const { payload } = await jwtVerify(token, enc.encode(env.JWT_REFRESH_SECRET));
    if (payload.type !== "refresh" || !payload.sub || !payload.familyId) return null;
    return { userId: payload.sub, familyId: payload.familyId };
  } catch {
    return null;
  }
}
