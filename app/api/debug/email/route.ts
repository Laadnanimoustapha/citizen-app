import { NextResponse } from "next/server";
import { sendEmail } from "../../../../lib/resend";

/**
 * GET /api/debug/email?to=test@example.com
 * Sends a test email to verify Resend is configured correctly.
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

  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev (sandbox)";

  const sent = await sendEmail({
    to,
    subject: "Test E-CITIZEN — Resend diagnostics",
    html: `
      <p>This is a diagnostic email from E-CITIZEN.</p>
      <p><strong>API Key set:</strong> ${apiKey ? "YES (" + apiKey.slice(0, 8) + "...)" : "NO"}</p>
      <p><strong>FROM address:</strong> ${fromEmail}</p>
      <p><strong>Recipient:</strong> ${to}</p>
      <p><strong>Time:</strong> ${new Date().toISOString()}</p>
    `,
  });

  return NextResponse.json({
    sent,
    apiKeyPresent: !!apiKey,
    fromAddress: fromEmail,
    to,
    note: sent
      ? "Email sent. If it does not arrive, check spam or verify recipient matches Resend account owner (sandbox limitation)."
      : "Email failed. Check Vercel function logs for [Resend] lines.",
  });
}
