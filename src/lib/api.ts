import { auth } from "@/lib/firebase";

export class ApiError extends Error {
  constructor(message: string, public status: number, public retryAfter?: number) {
    super(message);
  }
}

/** POST JSON to one of our API routes with the user's Firebase ID token attached. */
export async function postJson<T = { ok: true }>(path: string, body?: unknown): Promise<T> {
  const user = auth.currentUser;
  if (!user) throw new ApiError("You are not signed in.", 401);
  const token = await user.getIdToken();

  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body ?? {}),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error ?? "Request failed.", res.status, data.retryAfter);
  return data as T;
}
