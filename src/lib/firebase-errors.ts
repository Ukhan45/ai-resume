const MESSAGES: Record<string, string> = {
  "auth/email-already-in-use": "An account with this email already exists. Try signing in instead.",
  "auth/invalid-email": "That email address is not valid.",
  "auth/invalid-credential": "Incorrect email or password.",
  "auth/wrong-password": "Incorrect email or password.",
  "auth/user-not-found": "Incorrect email or password.",
  "auth/user-disabled": "This account has been disabled. Please contact support.",
  "auth/too-many-requests": "Too many attempts. Please wait a few minutes and try again.",
  "auth/network-request-failed": "Network error. Check your connection and try again.",
  "auth/weak-password": "Please choose a stronger password.",
  "auth/expired-action-code": "This link has expired. Please request a new one.",
  "auth/invalid-action-code": "This link is invalid or has already been used. Please request a new one.",
  "auth/requires-recent-login": "Please sign in again to continue.",
  "permission-denied": "You don't have permission to do that.",
  "storage/unauthorized": "You don't have permission to upload this file.",
};

export function friendlyError(err: unknown, fallback = "Something went wrong. Please try again."): string {
  const code = (err as { code?: string } | null)?.code;
  if (code && MESSAGES[code]) return MESSAGES[code];
  if (err instanceof Error && !code) return err.message;
  return fallback;
}
