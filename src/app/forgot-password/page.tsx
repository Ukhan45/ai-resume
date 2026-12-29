"use client";

import { useState } from "react";
import Link from "next/link";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { forgotPasswordSchema, zodFieldErrors } from "@/lib/validation";
import { friendlyError } from "@/lib/firebase-errors";
import { RouteGuard } from "@/components/RouteGuard";
import { Alert } from "@/components/ui/Alert";
import { TextField } from "@/components/ui/TextField";

export default function ForgotPasswordPage() {
  return (
    <RouteGuard mode="guest">
      <ForgotPasswordForm />
    </RouteGuard>
  );
}

function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) return setFieldError(zodFieldErrors(parsed.error).email ?? "");
    setFieldError("");
    setLoading(true);

    try {
      await sendPasswordResetEmail(auth, parsed.data.email);
      setSent(true);
    } catch (err) {
      const code = (err as { code?: string }).code;
      // Don't reveal whether an account exists.
      if (code === "auth/user-not-found") setSent(true);
      else setError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#fbfaff] lg:grid lg:grid-cols-[minmax(290px,30%)_1fr]">
      <aside className="relative flex min-h-[300px] flex-col overflow-hidden bg-[#061b50] px-8 py-8 text-white lg:min-h-screen lg:px-9 lg:py-10">
        <Link href="/login" className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-blue-300 bg-[#eef6ff] text-[9px] font-black text-[#143ea6] shadow-[0_0_18px_rgba(80,140,255,0.55)]">
            RAI
          </div>
          <div>
            <p className="text-[14px] font-bold tracking-wide">ResumeAI</p>
            <p className="mt-0.5 text-[9px] text-blue-100/70">Build · Enhance · Advance</p>
          </div>
        </Link>

        <div className="relative mt-7 h-36 overflow-hidden rounded-xl border border-blue-500/40 bg-gradient-to-br from-[#07195a] via-[#082c82] to-[#0a1958] sm:h-40 lg:mt-5 lg:h-[145px]">
          <svg aria-hidden="true" viewBox="0 0 640 320" className="absolute inset-0 h-full w-full" fill="none">
            <defs>
              <linearGradient id="forgot-orbit" x1="110" y1="250" x2="530" y2="70"><stop stopColor="#12D4F7"/><stop offset=".5" stopColor="#7156F1"/><stop offset="1" stopColor="#20AFFF"/></linearGradient>
              <linearGradient id="forgot-paper" x1="330" y1="55" x2="510" y2="240"><stop stopColor="#FCFDFF"/><stop offset="1" stopColor="#BFD6FF"/></linearGradient>
            </defs>
            <ellipse cx="320" cy="174" rx="270" ry="105" fill="#102BB5" fillOpacity=".35"/>
            <ellipse cx="320" cy="214" rx="255" ry="74" stroke="url(#forgot-orbit)" strokeWidth="7" opacity=".72"/>
            <ellipse cx="320" cy="214" rx="198" ry="48" stroke="#1D66FF" strokeWidth="2" opacity=".7"/>
            <g transform="rotate(-8 410 150)">
              <rect x="345" y="45" width="158" height="198" rx="12" fill="url(#forgot-paper)" stroke="#E8F1FF" strokeWidth="3"/>
              <circle cx="378" cy="82" r="14" fill="#2360E8"/>
              <path d="M360 114c0-10 8-18 18-18s18 8 18 18v3h-36v-3Z" fill="#2360E8"/>
              <rect x="413" y="66" width="61" height="9" rx="4" fill="#164CC4"/>
              <rect x="413" y="82" width="46" height="6" rx="3" fill="#91AFF0"/>
              <rect x="364" y="133" width="120" height="27" rx="7" fill="#E5EFFF"/>
              <circle cx="378" cy="146" r="6" fill="#1C63DE"/>
              <rect x="392" y="142" width="72" height="6" rx="3" fill="#5083DE"/>
              <rect x="364" y="168" width="120" height="27" rx="7" fill="#E5EFFF"/>
              <circle cx="378" cy="181" r="6" fill="#1C63DE"/>
              <rect x="392" y="177" width="58" height="6" rx="3" fill="#5083DE"/>
              <rect x="364" y="203" width="120" height="27" rx="7" fill="#D9E7FF"/>
            </g>
            <g transform="rotate(-13 218 112)">
              <rect x="184" y="82" width="70" height="62" rx="10" fill="#142D91" stroke="#3179FF" strokeWidth="2"/>
              <path d="M198 125v-18l11-8 10 6 9-11 10 9v22H198Z" fill="#69B6FF"/>
              <circle cx="202" cy="128" r="3" fill="#D8EFFF"/><circle cx="229" cy="128" r="3" fill="#D8EFFF"/>
            </g>
            <g transform="rotate(7 538 180)">
              <rect x="514" y="157" width="50" height="46" rx="9" fill="#142D91" stroke="#3179FF" strokeWidth="2"/>
              <circle cx="539" cy="178" r="9" fill="none" stroke="#78C7FF" strokeWidth="3"/>
              <path d="m546 185 10 10" stroke="#78C7FF" strokeWidth="4" strokeLinecap="round"/>
            </g>
            <path d="m122 86 4 11 11 4-11 4-4 11-4-11-11-4 11-4 4-11ZM562 48l4 10 10 4-10 4-4 10-4-10-10-4 10-4 4-10Z" fill="#4E86FF"/>
            <circle cx="295" cy="62" r="3" fill="#31B9FF"/><circle cx="123" cy="201" r="3" fill="#31B9FF"/>
          </svg>
        </div>

        <section className="relative z-10 mt-6">
          <h2 className="max-w-sm text-[25px] font-bold leading-[1.12] tracking-tight">
            Recover access to<br />your<br />ResumeAI account.
          </h2>
          <p className="mt-3 max-w-[260px] text-[10.5px] leading-[1.65] text-blue-100/80">
            Request a secure reset link to your verified email address, then
            <br className="hidden lg:block" /> choose a new password to return to your resumes.
          </p>
          <div className="mt-3 space-y-2 text-[10.5px] text-blue-100/80">
            <div className="flex items-center gap-2"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#2678df] text-[9px] font-bold text-white">1</span>Enter your registered email</div>
            <div className="flex items-center gap-2"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#2678df] text-[9px] font-bold text-white">2</span>Set a new strong password</div>
          </div>
        </section>

        <p className="relative z-10 mt-auto pt-10 text-[9px] leading-4 text-blue-100/50">Final Year Project · AI-Powered Resume Builder &amp; Career<br />Assistant</p>
      </aside>

      <section className="flex min-h-[calc(100vh-300px)] items-center justify-center px-5 py-10 lg:min-h-screen lg:px-10">
        <div className="w-[340px] max-w-full rounded-[12px] border border-[#d7dae6] bg-white px-5 py-5 shadow-[0_3px_8px_rgba(30,42,76,0.10)]">
          <div className="mb-4 flex items-center justify-between">
            <Link href="/login" className="inline-flex items-center gap-2 text-[10.5px] font-semibold text-[#30353f] hover:text-[#0640bd]">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="m15 18-6-6 6-6M9 12h11" strokeLinecap="round" strokeLinejoin="round"/></svg>
              Back to Sign In
            </Link>
            <div className="flex rounded-md border border-[#d8dce8] p-[3px] text-[8.5px] font-semibold text-[#697186]">
              <span className="rounded bg-[#edf2ff] px-2 py-1 text-[#264fa7]">Step 1: Request</span>
              <span className="px-2 py-1">Step 2: Reset</span>
            </div>
          </div>

          <div className="rounded-[10px] border border-[#dcdfe8] px-6 pb-6 pt-5">
            <div className="mb-4 flex h-8 w-8 items-center justify-center rounded-lg bg-[#eef3ff] text-[#0640bd]">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path d="M4 12a8 8 0 1 1 2.3 5.7M4 12V7m0 5h5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h1 className="text-[18px] font-bold leading-6 text-[#202431]">Forgot your password?</h1>
            <p className="mt-1 text-[9.5px] leading-[1.55] text-[#62697a]">Enter your email address and we will send you a password reset link.</p>

            {sent ? (
              <div className="mt-4">
                <Alert kind="success">
                  If an account exists for that email, a password reset link is on its way. Check your inbox.
                </Alert>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="mt-4 space-y-3" noValidate>
                {error && <Alert>{error}</Alert>}
                <div className="relative [&>div>label]:mb-1 [&>div>label]:text-[9.5px] [&>div>label]:font-semibold [&>div>label]:text-[#3d4250] [&>div>input]:h-8 [&>div>input]:rounded-md [&>div>input]:border-[#ccd2e1] [&>div>input]:text-[10.5px] [&>div>input]:leading-4">
                  <TextField
                    label="Registered email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    error={fieldError}
                    className="pl-9 focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                  />
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute left-2.5 top-[26px] h-4 w-4 text-[#0640bd]" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="4" y="6" width="16" height="12" rx="1.5"/><path d="m5 7 7 6 7-6"/>
                  </svg>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex h-9 w-full items-center justify-center rounded-md bg-[#073db8] px-4 text-[10.5px] font-semibold text-white transition hover:bg-[#06349c] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? "Please wait…" : "Send Reset Link"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
