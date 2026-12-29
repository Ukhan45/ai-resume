# AI Resume Builder – Module 1: Authentication & Profile Management

Next.js 14 (App Router) · TypeScript · Tailwind CSS · Firebase Auth · Firestore · Firebase Storage (optional avatar)

## What's included
- Sign up (name, email, password) → 6-digit email OTP → verified account
- OTP rules: expires in 10 min, 60 s resend cooldown, 5 wrong attempts per code, 5 sends/hour
- Sign in / sign out, forgot + reset password
- Profile view/update (name, phone, location, optional photo)
- Authorization: route guards, server-side token checks (`requireUser`), Firestore + Storage security rules

## Setup
1. `npm install`
2. Copy `.env.example` to `.env.local` and fill it in:
   - **Firebase web config**: Project settings → Your apps → Web app (create one if needed).
   - **Admin credentials**: Project settings → Service accounts → Generate new private key.
   - **OTP_SECRET**: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   - **SMTP**: Gmail needs 2-Step Verification + an App Password. If `SMTP_HOST` is empty in development, the code is printed in the terminal instead of emailed.
3. Firebase Console:
   - Build → **Firestore Database** → Create database.
   - Authentication → Settings → Authorized domains: `localhost` is there by default; add your Vercel domain later.
   - (Optional) Authentication → Templates → Password reset → edit template → set the action URL to `http://localhost:3000/reset-password` so reset links open your own page.
   - (Optional) Build → **Storage** → Get started (needed only for profile photos).
4. Publish the security rules: paste `firestore.rules` and `storage.rules` into the console Rules tabs, or run `firebase deploy --only firestore:rules,storage`.
5. `npm run dev` → http://localhost:3000

## How verification works
1. Sign-up creates the Firebase user, then calls `POST /api/auth/send-otp` (Bearer ID token).
2. The server stores an HMAC of the code in `emailOtps/{uid}` (clients cannot read it) and emails the code.
3. `POST /api/auth/verify-otp` checks the code inside a transaction, then sets `emailVerified = true` via the Admin SDK and creates `users/{uid}`.
4. Firestore/Storage rules require `email_verified == true`, so an unverified account can't read or write data even if someone bypasses the UI.

## Using auth in later modules
- Client: `const { user } = useAuth()`; wrap pages in `<RouteGuard mode="protected">`.
- Server: `const decoded = await requireVerifiedUser(req)` from `src/lib/server/http.ts`.
- Resumes should live at `users/{uid}/resumes/{resumeId}` (rules already cover this path).

## Known limitations
- OTP limits are per account, not per IP; add IP rate limiting (e.g. Upstash) before production.
- Unverified accounts are not auto-deleted; a scheduled cleanup can be added later.
