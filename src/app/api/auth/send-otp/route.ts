import { NextResponse } from "next/server";
import { adminDb } from "@/lib/server/admin";
import { errorResponse, HttpError, requireUser } from "@/lib/server/http";
import { generateOtp, hashOtp, OTP_CONFIG, OtpRecord } from "@/lib/server/otp";
import { sendOtpEmail } from "@/lib/server/mailer";

export const runtime = "nodejs";

const HOUR = 60 * 60 * 1000;

export async function POST(req: Request) {
  try {
    const decoded = await requireUser(req);
    if (decoded.email_verified) throw new HttpError(400, "Your email is already verified.");
    if (!decoded.email) throw new HttpError(400, "This account has no email address.");

    const ref = adminDb().collection("emailOtps").doc(decoded.uid);
    const code = generateOtp();
    const now = Date.now();

    // Enforce cooldown + hourly send limit atomically, then store the new hashed code.
    await adminDb().runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const prev = snap.data() as OtpRecord | undefined;
      let sendCount = 1;
      let windowStart = now;

      if (prev) {
        const waitMs = prev.lastSentAt + OTP_CONFIG.resendCooldownMs - now;
        if (waitMs > 0) {
          const secs = Math.ceil(waitMs / 1000);
          throw new HttpError(429, `Please wait ${secs}s before requesting a new code.`, secs);
        }
        if (now - prev.windowStart < HOUR) {
          if (prev.sendCount >= OTP_CONFIG.maxSendsPerHour) {
            const secs = Math.ceil((prev.windowStart + HOUR - now) / 1000);
            throw new HttpError(429, "Too many codes requested. Please try again later.", secs);
          }
          sendCount = prev.sendCount + 1;
          windowStart = prev.windowStart;
        }
      }

      const record: OtpRecord = {
        codeHash: hashOtp(decoded.uid, code),
        expiresAt: now + OTP_CONFIG.expiryMs,
        attempts: 0,
        lastSentAt: now,
        sendCount,
        windowStart,
      };
      tx.set(ref, record);
    });

    try {
      await sendOtpEmail(decoded.email, code);
    } catch (err) {
      console.error("OTP email failed:", err);
      await ref.update({ lastSentAt: 0 }); // don't punish the user with a cooldown
      throw new HttpError(502, "We couldn't send the verification email. Please try again.");
    }

    return NextResponse.json({
      ok: true,
      cooldownSeconds: OTP_CONFIG.resendCooldownMs / 1000,
      expiresInSeconds: OTP_CONFIG.expiryMs / 1000,
    });
  } catch (err) {
    return errorResponse(err);
  }
}
