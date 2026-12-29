import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "@/lib/server/admin";
import { errorResponse, HttpError, requireUser } from "@/lib/server/http";
import { hashOtp, OTP_CONFIG, OtpRecord, safeEqual } from "@/lib/server/otp";
import { otpSchema } from "@/lib/validation";

export const runtime = "nodejs";

type Outcome =
  | { status: "ok" }
  | { status: "no_code" }
  | { status: "expired" }
  | { status: "locked" }
  | { status: "invalid"; remaining: number };

export async function POST(req: Request) {
  try {
    const decoded = await requireUser(req);
    const parsed = otpSchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) throw new HttpError(400, parsed.error.issues[0].message);
    if (decoded.email_verified) return NextResponse.json({ ok: true });

    const ref = adminDb().collection("emailOtps").doc(decoded.uid);
    const now = Date.now();

    const outcome = await adminDb().runTransaction(async (tx): Promise<Outcome> => {
      const snap = await tx.get(ref);
      if (!snap.exists) return { status: "no_code" };
      const rec = snap.data() as OtpRecord;

      if (now > rec.expiresAt) {
        tx.delete(ref);
        return { status: "expired" };
      }
      if (rec.attempts >= OTP_CONFIG.maxAttempts) return { status: "locked" };

      if (!safeEqual(hashOtp(decoded.uid, parsed.data.code), rec.codeHash)) {
        const attempts = rec.attempts + 1;
        tx.update(ref, { attempts });
        return { status: "invalid", remaining: OTP_CONFIG.maxAttempts - attempts };
      }

      tx.delete(ref);
      return { status: "ok" };
    });

    switch (outcome.status) {
      case "no_code":
        throw new HttpError(400, "No active code. Please request a new one.");
      case "expired":
        throw new HttpError(400, "This code has expired. Please request a new one.");
      case "locked":
        throw new HttpError(429, "Too many incorrect attempts. Please request a new code.");
      case "invalid":
        throw new HttpError(
          400,
          outcome.remaining > 0
            ? `Incorrect code. ${outcome.remaining} attempt${outcome.remaining === 1 ? "" : "s"} left.`
            : "Incorrect code. Please request a new one.",
        );
    }

    // Code is correct: mark the email verified and create the profile document.
    const record = await adminAuth().getUser(decoded.uid);
    await adminAuth().updateUser(decoded.uid, { emailVerified: true });

    const profileRef = adminDb().collection("users").doc(decoded.uid);
    if (!(await profileRef.get()).exists) {
      await profileRef.set({
        displayName: record.displayName ?? "",
        email: record.email ?? "",
        phone: "",
        location: "",
        photoURL: record.photoURL ?? null,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
