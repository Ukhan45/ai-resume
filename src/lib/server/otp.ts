import crypto from "crypto";

export const OTP_CONFIG = {
  length: 6,
  expiryMs: 10 * 60 * 1000, // code valid for 10 minutes
  resendCooldownMs: 60 * 1000, // 60 s between sends
  maxAttempts: 5, // wrong guesses allowed per code
  maxSendsPerHour: 5, // sends allowed per rolling hour
} as const;

export function generateOtp(): string {
  return crypto.randomInt(0, 10 ** OTP_CONFIG.length).toString().padStart(OTP_CONFIG.length, "0");
}

/** Codes are stored as an HMAC, never in plain text. */
export function hashOtp(uid: string, code: string): string {
  const secret = process.env.OTP_SECRET;
  if (!secret) throw new Error("OTP_SECRET is not set.");
  return crypto.createHmac("sha256", secret).update(`${uid}:${code}`).digest("hex");
}

export function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

export interface OtpRecord {
  codeHash: string;
  expiresAt: number;
  attempts: number;
  lastSentAt: number;
  sendCount: number;
  windowStart: number;
}
