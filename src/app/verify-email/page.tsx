"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ApiError, postJson } from "@/lib/api";
import { otpSchema } from "@/lib/validation";
import { RouteGuard } from "@/components/RouteGuard";
import { Alert } from "@/components/ui/Alert";

const COOLDOWN_SECONDS = 60;

export default function VerifyEmailPage() {
  return (
    <RouteGuard mode="unverified">
      <VerifyEmailForm />
    </RouteGuard>
  );
}

function VerifyEmailForm() {
  const router = useRouter();
  const { user, refresh, signOut } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // If we just sent a code (signup/login), start the resend timer.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("sent") === "1") {
      setCooldown(COOLDOWN_SECONDS);
      setInfo("We've sent a 6-digit code to your email.");
    }
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function onVerify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    const parsed = otpSchema.safeParse({ code });
    if (!parsed.success) return setError(parsed.error.issues[0].message);

    setVerifying(true);
    try {
      await postJson("/api/auth/verify-otp", { code: parsed.data.code });
      await refresh();
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed.");
      setVerifying(false);
    }
  }

  async function onResend() {
    setError("");
    setInfo("");
    setResending(true);
    try {
      const res = await postJson<{ cooldownSeconds: number }>("/api/auth/send-otp");
      setCooldown(res.cooldownSeconds ?? COOLDOWN_SECONDS);
      setCode("");
      setInfo("A new code has been sent. Any earlier code no longer works.");
    } catch (err) {
      if (err instanceof ApiError && err.retryAfter) setCooldown(err.retryAfter);
      setError(err instanceof Error ? err.message : "Could not resend the code.");
    } finally {
      setResending(false);
    }
  }

  async function onUseDifferentAccount() {
    await signOut();
    router.replace("/login");
  }

  const otpDigits = Array.from({ length: 6 }, (_, index) => code[index] ?? "");
  const cooldownLabel = `${String(Math.floor(cooldown / 60)).padStart(2, "0")}:${String(cooldown % 60).padStart(2, "0")}`;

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
              <linearGradient id="verify-orbit" x1="120" y1="240" x2="520" y2="80" gradientUnits="userSpaceOnUse">
                <stop stopColor="#00D9FF" />
                <stop offset=".5" stopColor="#794BFF" />
                <stop offset="1" stopColor="#19BFFF" />
              </linearGradient>
              <linearGradient id="verify-paper" x1="340" y1="42" x2="490" y2="240" gradientUnits="userSpaceOnUse">
                <stop stopColor="#F8FBFF" />
                <stop offset="1" stopColor="#BCD8FF" />
              </linearGradient>
              <filter id="verify-glow" x="30" y="0" width="600" height="320" filterUnits="userSpaceOnUse">
                <feGaussianBlur stdDeviation="9" />
              </filter>
            </defs>
            <ellipse cx="320" cy="170" rx="270" ry="101" fill="#102BB5" fillOpacity=".42" />
            <ellipse cx="320" cy="211" rx="250" ry="72" stroke="url(#verify-orbit)" strokeWidth="8" opacity=".55" filter="url(#verify-glow)" />
            <ellipse cx="320" cy="211" rx="250" ry="72" stroke="url(#verify-orbit)" strokeWidth="6" />
            <ellipse cx="320" cy="211" rx="198" ry="49" stroke="#1D66FF" strokeWidth="2" opacity=".75" />
            <g transform="rotate(-7 405 146)">
              <rect x="348" y="42" width="154" height="194" rx="12" fill="url(#verify-paper)" />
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
            Verify your email to protect your resume workspace.
          </h2>
          <p className="mt-2 max-w-md text-[11px] leading-[1.55] text-blue-100/80">
            Every account is verified with a time-limited 6-digit code before
            <br className="hidden lg:block" /> accessing personal resume records and AI tools.
          </p>
        </section>

        <div className="relative z-10 mt-5 rounded-xl bg-[#1d4ed8] px-4 py-4 text-[10px] leading-[1.6] text-blue-50 shadow-sm">
          <p className="flex items-center gap-2 font-semibold">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z" />
              <path d="m9 12 2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Security safeguards
          </p>
          <p className="mt-2 max-w-[230px] text-blue-100">
            Your verification code is temporary. Request a new code after the resend cooldown ends.
          </p>
        </div>
      </aside>

      <section className="flex min-h-[calc(100vh-310px)] items-center justify-center px-4 py-8 sm:px-8 lg:min-h-screen lg:px-10 lg:py-10">
        <div className="w-full max-w-[336px] rounded-xl border border-[#d6d9e7] bg-white px-6 py-6 shadow-[0_2px_4px_rgba(18,30,61,0.12)]">
          <div className="mb-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onUseDifferentAccount}
              className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#51586a] hover:text-[#0640bd]"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m14 18-6-6 6-6M8 12h12" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Change email
            </button>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#d2faf2] px-2.5 py-1 text-[9px] font-semibold text-[#28736b]">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="13" r="8" />
                <path d="M12 9v4l2.5 1.5M9 2h6" strokeLinecap="round" />
              </svg>
              {cooldown > 0 ? `Resend ${cooldownLabel}` : "Email verification"}
            </span>
          </div>

          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-[#f0f3ff] text-[#0640bd]">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M4 6h16v12H4z" />
              <path d="m5 7 7 6 7-6M14 16l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="text-[19px] font-bold leading-6 tracking-tight text-[#202431]">Enter 6-digit code</h1>
          <p className="mt-1 text-[10px] leading-[1.5] text-[#51586a]">
            We sent a verification code to {user?.email ?? "your email"}.
          </p>

          <form onSubmit={onVerify} className="mt-4" noValidate>
            {error && <div className="mb-3"><Alert>{error}</Alert></div>}
            {info && <div className="mb-3"><Alert kind="info">{info}</Alert></div>}
            <label htmlFor="verification-code" className="sr-only">Verification code</label>
            <div className="group relative">
              <div aria-hidden="true" className="grid grid-cols-6 gap-1.5">
                {otpDigits.map((digit, index) => (
                  <div
                    key={index}
                    className={`flex h-[42px] items-center justify-center rounded-md border text-lg font-semibold ${
                      digit
                        ? "border-[#164bc8] bg-[#f2f5ff] text-[#173c9c]"
                        : index === code.length
                          ? "border-violet-500 bg-white text-[#173c9c]"
                          : "border-[#d3d8e6] bg-white text-[#173c9c]"
                    }`}
                  >
                    {digit || <span className="text-[11px] text-slate-400">•</span>}
                  </div>
                ))}
              </div>
              <input
                id="verification-code"
                name="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                aria-label="6-digit verification code"
                aria-invalid={Boolean(error)}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
              />
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 text-[9px]">
              <p className="text-[#51586a]">Enter the code from your inbox.</p>
              <button
                type="button"
                onClick={onResend}
                disabled={cooldown > 0 || resending}
                className="shrink-0 font-semibold text-[#0640bd] hover:underline disabled:cursor-not-allowed disabled:text-slate-400 disabled:no-underline"
              >
                {resending ? "Sending…" : cooldown > 0 ? `Resend code (${cooldownLabel})` : "Resend code"}
              </button>
            </div>

            <button
              type="submit"
              disabled={verifying || code.length !== 6}
              className="mt-4 inline-flex h-[34px] w-full items-center justify-center gap-2 rounded-md bg-[#073db8] px-4 text-[10px] font-semibold text-white transition hover:bg-[#06349c] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {verifying ? "Please wait…" : "Verify Email & Continue"}
              {!verifying && (
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="9" />
                  <path d="m8 12 2.5 2.5L16 9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          </form>

          <div className="mt-4 border-t border-[#d8dbe5] pt-3 text-[9px] leading-[1.5] text-[#51586a]">
            Didn&apos;t receive the email? Check your spam folder or resend after the cooldown.
          </div>
        </div>
      </section>
    </main>
  );
}
