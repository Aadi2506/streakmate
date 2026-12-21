import crypto from "crypto";

export function generateRandomToken(byteLength = 32) {
  return crypto.randomBytes(byteLength).toString("hex");
}

export function generateUuid() {
  return crypto.randomUUID();
}

export function hashSha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}
