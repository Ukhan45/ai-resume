"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { confirmPasswordReset, verifyPasswordResetCode } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { resetPasswordSchema, zodFieldErrors } from "@/lib/validation";
import { friendlyError } from "@/lib/firebase-errors";
import { AuthCard } from "@/components/AuthCard";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { TextField } from "@/components/ui/TextField";

type Stage = "checking" | "invalid" | "form" | "done";

export default function ResetPasswordPage() {
  const [stage, setStage] = useState<Stage>("checking");
  const [oobCode, setOobCode] = useState("");
  const [email, setEmail] = useState("");
  const [values, setValues] = useState({ password: "", confirmPassword: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  // Firebase appends ?mode=resetPassword&oobCode=... to this page's URL.
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("oobCode");
    if (!code) return setStage("invalid");
    setOobCode(code);
    verifyPasswordResetCode(auth, code)
      .then((addr) => {
        setEmail(addr);
        setStage("form");
      })
      .catch(() => setStage("invalid"));
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    const parsed = resetPasswordSchema.safeParse(values);
    if (!parsed.success) return setErrors(zodFieldErrors(parsed.error));
    setErrors({});
    setLoading(true);
    try {
      await confirmPasswordReset(auth, oobCode, parsed.data.password);
      setStage("done");
    } catch (err) {
      setFormError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  }

  if (stage === "checking") return <Spinner fullPage />;

  return (
    <AuthCard
      title="Choose a new password"
      subtitle={stage === "form" ? `For ${email}` : undefined}
      footer={
        <Link href="/login" className="font-medium text-indigo-600 hover:underline">
          Back to sign in
        </Link>
      }
    >
      {stage === "invalid" && (
        <>
          <Alert>This reset link is invalid or has expired.</Alert>
          <Link href="/forgot-password" className="block text-sm font-medium text-indigo-600 hover:underline">
            Request a new link
          </Link>
        </>
      )}
      {stage === "done" && (
        <>
          <Alert kind="success">Your password has been updated.</Alert>
          <Link href="/login" className="block text-sm font-medium text-indigo-600 hover:underline">
            Sign in with your new password
          </Link>
        </>
      )}
      {stage === "form" && (
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {formError && <Alert>{formError}</Alert>}
          <TextField label="New password" name="password" type="password" autoComplete="new-password" value={values.password} onChange={(e) => setValues({ ...values, password: e.target.value })} error={errors.password} hint="8+ characters with uppercase, lowercase, a number and a special character." />
          <TextField label="Confirm new password" name="confirmPassword" type="password" autoComplete="new-password" value={values.confirmPassword} onChange={(e) => setValues({ ...values, confirmPassword: e.target.value })} error={errors.confirmPassword} />
          <Button type="submit" loading={loading} className="w-full">
            Update password
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
