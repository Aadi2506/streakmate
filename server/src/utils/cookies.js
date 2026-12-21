import { env } from "../config/env.js";

export const ACCESS_COOKIE_NAME = "access_token";
export const REFRESH_COOKIE_NAME = "refresh_token";

function getCookieBaseOptions() {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  };
}

export function setAuthCookies(res, accessToken, refreshToken) {
  const base = getCookieBaseOptions();
  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    ...base,
    maxAge: 15 * 60 * 1000, // 15m
  });
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...base,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7d
  });
}

export function clearAuthCookies(res) {
  const base = getCookieBaseOptions();
  res.cookie(ACCESS_COOKIE_NAME, "", { ...base, maxAge: 0 });
  res.cookie(REFRESH_COOKIE_NAME, "", { ...base, maxAge: 0 });
}
