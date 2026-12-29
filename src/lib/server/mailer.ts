import nodemailer from "nodemailer";
import { OTP_CONFIG } from "@/lib/server/otp";

export async function sendOtpEmail(to: string, code: string) {
  const minutes = OTP_CONFIG.expiryMs / 60000;

  // Dev convenience: without SMTP configured, print the code to the server console.
  if (!process.env.SMTP_HOST) {
    if (process.env.NODE_ENV === "production") throw new Error("SMTP is not configured.");
    console.log(`\n[DEV] Verification code for ${to}: ${code}\n`);
    return;
  }

  const port = Number(process.env.SMTP_PORT ?? 587);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  await transporter.sendMail({
    from: process.env.MAIL_FROM ?? process.env.SMTP_USER,
    to,
    subject: `${code} is your verification code`,
    text: `Your AI Resume Builder verification code is ${code}.\nIt expires in ${minutes} minutes. If you didn't create an account, you can ignore this email.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:420px;margin:auto;padding:24px">
        <h2 style="margin:0 0 12px">Verify your email</h2>
        <p style="color:#475569">Enter this code to finish creating your AI Resume Builder account:</p>
        <p style="font-size:32px;letter-spacing:8px;font-weight:bold;margin:16px 0">${code}</p>
        <p style="color:#64748b;font-size:13px">This code expires in ${minutes} minutes. If you didn't request it, you can safely ignore this email.</p>
      </div>`,
  });
}
