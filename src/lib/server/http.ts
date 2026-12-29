import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/server/admin";

export class HttpError extends Error {
  constructor(public status: number, message: string, public retryAfter?: number) {
    super(message);
  }
}

/**
 * Verifies the Firebase ID token in the Authorization header.
 * Reuse this in every protected API route in later modules.
 */
export async function requireUser(req: Request) {
  const header = req.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) throw new HttpError(401, "Missing authentication token.");
  try {
    return await adminAuth().verifyIdToken(header.slice(7), true);
  } catch {
    throw new HttpError(401, "Your session is invalid or has expired. Please sign in again.");
  }
}

/** Same as requireUser, but also requires a verified email. */
export async function requireVerifiedUser(req: Request) {
  const decoded = await requireUser(req);
  if (!decoded.email_verified) throw new HttpError(403, "Please verify your email first.");
  return decoded;
}

export function errorResponse(err: unknown) {
  if (err instanceof HttpError) {
    return NextResponse.json({ error: err.message, retryAfter: err.retryAfter }, { status: err.status });
  }
  console.error(err);
  return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}
