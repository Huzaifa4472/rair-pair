import crypto from "crypto";

export const OTP_TTL_MS = 10 * 60 * 1000;
export const RESET_TOKEN_TTL_MS = 10 * 60 * 1000;

export function generateOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

export function hashValue(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export function generateResetToken() {
  return crypto.randomBytes(32).toString("hex");
}
