"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { signUpSchema, zodFieldErrors } from "@/lib/validation";
import { friendlyError } from "@/lib/firebase-errors";
import { postJson } from "@/lib/api";
import { RouteGuard } from "@/components/RouteGuard";
import { Alert } from "@/components/ui/Alert";
import { TextField } from "@/components/ui/TextField";

export default function SignUpPage() {
  return (
    <RouteGuard mode="guest">
      <SignUpForm />
    </RouteGuard>
  );
}

function SignUpForm() {
  const router = useRouter();
  const [values, setValues] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const set = (k: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues((v) => ({ ...v, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    const parsed = signUpSchema.safeParse(values);
    if (!parsed.success) return setErrors(zodFieldErrors(parsed.error));
    setErrors({});
    setLoading(true);

    try {
      const cred = await createUserWithEmailAndPassword(auth, parsed.data.email, parsed.data.password);
      await updateProfile(cred.user, { displayName: parsed.data.name });
      await cred.user.getIdToken(true); // so the server sees the display name

      let sent = true;
      try {
        await postJson("/api/auth/send-otp");
      } catch {
        sent = false; // the user can press "Resend" on the next screen
      }
      router.replace(`/verify-email${sent ? "?sent=1" : ""}`);
    } catch (err) {
      setFormError(friendlyError(err));
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f9f8ff] lg:grid lg:grid-cols-[minmax(340px,31.5%)_1fr]">
      <aside className="relative flex min-h-[310px] flex-col overflow-hidden bg-[#061332] px-7 py-7 text-white sm:px-9 lg:min-h-screen lg:px-9 lg:py-9">
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-blue-300 bg-white text-[10px] font-black leading-none text-blue-800 shadow-[0_0_18px_rgba(80,140,255,0.65)]">
            RAI
          </div>
          <div>
            <p className="text-sm font-bold tracking-wide">ResumeAI</p>
            <p className="mt-0.5 text-[10px] tracking-wide text-blue-100/80">Build · Enhance · Advance</p>
          </div>
        </div>

        <div className="relative mt-6 h-36 overflow-hidden rounded-xl border border-blue-700 bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-950 sm:h-40 lg:mt-5">
          <svg
            aria-hidden="true"
            viewBox="0 0 640 320"
            className="absolute inset-0 h-full w-full"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="orbit" x1="120" y1="240" x2="520" y2="80" gradientUnits="userSpaceOnUse">
                <stop stopColor="#00D9FF" />
                <stop offset=".5" stopColor="#794BFF" />
                <stop offset="1" stopColor="#19BFFF" />
              </linearGradient>
              <linearGradient id="paper" x1="340" y1="42" x2="490" y2="240" gradientUnits="userSpaceOnUse">
                <stop stopColor="#F8FBFF" />
                <stop offset="1" stopColor="#BCD8FF" />
              </linearGradient>
              <filter id="glow" x="30" y="0" width="600" height="320" filterUnits="userSpaceOnUse">
                <feGaussianBlur stdDeviation="9" />
              </filter>
            </defs>
            <ellipse cx="320" cy="170" rx="270" ry="101" fill="#102BB5" fillOpacity=".42" />
            <ellipse cx="320" cy="211" rx="250" ry="72" stroke="url(#orbit)" strokeWidth="8" opacity=".55" filter="url(#glow)" />
            <ellipse cx="320" cy="211" rx="250" ry="72" stroke="url(#orbit)" strokeWidth="6" />
            <ellipse cx="320" cy="211" rx="198" ry="49" stroke="#1D66FF" strokeWidth="2" opacity=".75" />
            <g transform="rotate(-7 405 146)">
              <rect x="348" y="42" width="154" height="194" rx="12" fill="url(#paper)" />
              <circle cx="378" cy="77" r="13" fill="#2360E8" />
              <path d="M360 108c0-10 8-18 18-18s18 8 18 18v3h-36v-3Z" fill="#2360E8" />
              <rect x="411" y="65" width="64" height="8" rx="4" fill="#164CC4" />
              <rect x="411" y="81" width="48" height="6" rx="3" fill="#8BAFEF" />
              <rect x="366" y="129" width="111" height="24" rx="6" fill="#E5EFFF" />
              <circle cx="379" cy="141" r="5" fill="#1C63DE" />
              <rect x="392" y="138" width="67" height="5" rx="2.5" fill="#5083DE" />
              <rect x="366" y="161" width="111" height="24" rx="6" fill="#E5EFFF" />
              <circle cx="379" cy="173" r="5" fill="#1C63DE" />
              <rect x="392" y="170" width="55" height="5" rx="2.5" fill="#5083DE" />
              <rect x="366" y="193" width="111" height="24" rx="6" fill="#D9E7FF" />
              <rect x="378" y="201" width="85" height="7" rx="3.5" fill="#6A49EE" />
            </g>
            <g transform="rotate(-13 222 112)">
              <rect x="188" y="82" width="63" height="58" rx="10" fill="#142D91" stroke="#3179FF" strokeWidth="2" />
              <path d="M202 125v-16l10-8 9 6 8-11 9 8v21h-36Z" fill="#69B6FF" />
              <path d="M202 125h36" stroke="#C9E6FF" strokeWidth="3" />
            </g>
            <g transform="rotate(8 524 179)">
              <rect x="501" y="157" width="47" height="43" rx="9" fill="#142D91" stroke="#3179FF" strokeWidth="2" />
              <path d="M513 177h23v15h-23zM510 174l14-10 15 10" stroke="#78C7FF" strokeWidth="3" strokeLinejoin="round" />
            </g>
            <path d="m565 51 4 11 11 4-11 4-4 11-4-11-11-4 11-4 4-11Z" fill="#5AC8FF" />
            <path d="m101 87 3 8 8 3-8 3-3 8-3-8-8-3 8-3 3-8Z" fill="#426DFF" />
            <circle cx="294" cy="63" r="3" fill="#31B9FF" />
            <circle cx="123" cy="201" r="3" fill="#31B9FF" />
            <circle cx="550" cy="116" r="2" fill="#8E7AFF" />
          </svg>
        </div>

        <section className="relative z-10 mt-5">
          <h2 className="max-w-sm text-[22px] font-bold leading-tight tracking-tight sm:text-2xl">
            Craft an ATS-ready resume grounded in your real experience.
          </h2>
          <p className="mt-2 max-w-md text-[11px] leading-[1.55] text-blue-100/80">
            Combine structured editing, ethical AI drafting, ML job-role prediction,
            <br className="hidden lg:block" /> and semantic job matching in one workspace.
          </p>
        </section>

        <div className="relative z-10 mt-5 space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-xs">▰</div>
            <div>
              <p className="text-[11px] font-semibold">Structured Resume Builder</p>
              <p className="text-[9px] text-blue-100/75">Manage multiple tailored resumes with live ATS templates.</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-purple-600 text-xs">✣</div>
            <div>
              <p className="text-[11px] font-semibold">Review-First Generative AI</p>
              <p className="text-[9px] text-blue-100/75">Draft summaries and bullets without fabricating credentials.</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-700 text-xs">⌕</div>
            <div>
              <p className="text-[11px] font-semibold">ML Role &amp; Semantic Matching</p>
              <p className="text-[9px] text-blue-100/75">Compare your profile against target JDs and spot skill gaps.</p>
            </div>
          </div>
        </div>

        <p className="relative z-10 mt-auto hidden pt-8 text-[9px] text-blue-100/75 lg:block">
          Final Year Project · AI-Powered Resume Builder &amp; Career Assistant
        </p>
      </aside>

      <section className="flex min-h-[calc(100vh-310px)] items-center justify-center px-4 py-8 sm:px-8 lg:min-h-screen lg:px-10 lg:py-10">
        <div className="w-full max-w-[336px] rounded-xl border border-[#d6d9e7] bg-white px-6 py-6 shadow-[0_2px_4px_rgba(18,30,61,0.12)]">
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[#f0f3ff] text-[#0640bd]">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="9" cy="8" r="3" />
              <path d="M3.5 19v-1.5A4.5 4.5 0 0 1 8 13h2a4.5 4.5 0 0 1 4.5 4.5V19h-11Z" />
              <path d="M17 7v6m-3-3h6" strokeLinecap="round" />
            </svg>
          </div>
          <h1 className="text-[19px] font-bold leading-6 tracking-tight text-[#202431]">Create your account</h1>
          <p className="mt-1 text-[10px] leading-[1.5] text-[#51586a]">
            Start building and analyzing your resumes. We will verify your email with a 6-digit code.
          </p>

          <div className="mt-5">
            <form onSubmit={onSubmit} className="space-y-3" noValidate>
              {formError && <Alert>{formError}</Alert>}
              <div className="relative [&>div>label]:mb-1 [&>div>label]:text-[10px] [&>div>label]:font-semibold [&>div>label]:leading-4 [&>div>label]:text-[#333844] [&>div>input]:rounded-md [&>div>input]:border-[#cbd1e2] [&>div>input]:text-[11px] [&>div>input]:leading-4">
                <TextField
                  label="Full name"
                  name="name"
                  autoComplete="name"
                  value={values.name}
                  onChange={set("name")}
                  error={errors.name}
                  className="h-8 pl-9 focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                />
                <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute left-2.5 top-[27px] h-4 w-4 text-[#0640bd]" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="8" r="3" />
                  <path d="M5 19v-1a7 7 0 0 1 14 0v1H5Z" />
                </svg>
              </div>
              <div className="relative [&>div>label]:mb-1 [&>div>label]:text-[10px] [&>div>label]:font-semibold [&>div>label]:leading-4 [&>div>label]:text-[#333844] [&>div>input]:rounded-md [&>div>input]:border-[#cbd1e2] [&>div>input]:text-[11px] [&>div>input]:leading-4">
                <TextField
                  label="Email address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={values.email}
                  onChange={set("email")}
                  error={errors.email}
                  className="h-8 pl-9 focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                />
                <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute left-2.5 top-[27px] h-4 w-4 text-[#0640bd]" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="4" y="6" width="16" height="12" rx="1.5" />
                  <path d="m5 7 7 6 7-6" />
                </svg>
              </div>
              <div className="relative [&>div>label]:mb-1 [&>div>label]:text-[10px] [&>div>label]:font-semibold [&>div>label]:leading-4 [&>div>label]:text-[#333844] [&>div>input]:rounded-md [&>div>input]:border-[#cbd1e2] [&>div>input]:text-[11px] [&>div>input]:leading-4 [&>div>p]:mt-1 [&>div>p]:text-[9px] [&>div>p]:leading-3">
                <TextField
                  label="Password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={values.password}
                  onChange={set("password")}
                  error={errors.password}
                  hint="8+ characters with uppercase, lowercase, a number and a special character."
                  className="h-8 px-9 focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                />
                <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute left-2.5 top-[27px] h-4 w-4 text-[#0640bd]" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="5" y="10" width="14" height="11" rx="2" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" />
                </svg>
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-[25px] rounded p-0.5 text-slate-500 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {showPassword ? (
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                      <path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c5.5 0 9 7 9 7a15.8 15.8 0 0 1-3.1 3.8M6.2 6.2C3.9 7.7 3 12 3 12s3.5 7 9 7c1.1 0 2.1-.3 3-.7" />
                    </svg>
                  ) : (
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7Z" />
                      <circle cx="12" cy="12" r="2.5" />
                    </svg>
                  )}
                </button>
              </div>
              <div className="[&>div>label]:mb-1 [&>div>label]:text-[10px] [&>div>label]:font-semibold [&>div>label]:leading-4 [&>div>label]:text-[#333844] [&>div>input]:h-8 [&>div>input]:rounded-md [&>div>input]:border-[#cbd1e2] [&>div>input]:text-[11px] [&>div>input]:leading-4">
                <TextField
                label="Confirm password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                value={values.confirmPassword}
                onChange={set("confirmPassword")}
                error={errors.confirmPassword}
                className="focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-md bg-[#073db8] px-4 text-[11px] font-semibold text-white transition hover:bg-[#06349c] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? "Please wait…" : "Create Account & Send OTP"}
                {!loading && (
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            </form>
          </div>

          <div className="mt-4 border-t border-[#d8dbe5] pt-3 text-center text-[11px] text-[#51586a]">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[#0640bd] hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
