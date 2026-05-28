import { NextResponse } from "next/server";
import { sendEmail } from "../../../../lib/mailer";

/**
 * GET /api/debug/email?to=test@example.com
 * Sends a test email to verify Nodemailer is configured correctly.
 * Remove this route before production launch.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const to = searchParams.get("to");

  if (!to) {
    return NextResponse.json(
      { error: "Missing ?to= query param. Example: /api/debug/email?to=your@email.com" },
      { status: 400 }
    );
  }

  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_PASS;

  const sent = await sendEmail({
    to,
    subject: "Test E-CITIZEN — Nodemailer diagnostics",
    html: `
      <p>This is a diagnostic email from E-CITIZEN.</p>
      <p><strong>GMAIL_USER set:</strong> ${user ? "YES" : "NO"}</p>
      <p><strong>GMAIL_PASS set:</strong> ${pass ? "YES" : "NO"}</p>
      <p><strong>Recipient:</strong> ${to}</p>
      <p><strong>Time:</strong> ${new Date().toISOString()}</p>
    `,
  });

  return NextResponse.json({
    sent,
    userPresent: !!user,
    passPresent: !!pass,
    to,
    note: sent
      ? "Email sent via Gmail SMTP."
      : "Email failed. Check Vercel function logs for [Mailer] lines.",
  });
}
