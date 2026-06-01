import crypto from "crypto";
import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/mailer";
import {
  createSignupToken,
  hashSignupCode,
  SIGNUP_COOKIE,
  SIGNUP_MAX_AGE,
} from "@/lib/signupVerification";

function createCode(): string {
  // crypto.randomInt is cryptographically secure, unlike Math.random()
  return (100000 + crypto.randomInt(0, 900000)).toString();
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function buildVerificationEmail(fullName: string, code: string) {
  return `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#083D30">
      <h2 style="margin:0 0 12px">Verification de votre compte E-CITIZEN</h2>
      <p>Bonjour ${escapeHtml(fullName)},</p>
      <p>Utilisez le code suivant pour confirmer votre adresse e-mail et creer votre compte :</p>
      <div style="font-size:28px;font-weight:800;letter-spacing:6px;background:#FAF8F2;border:1px solid #D4AF37;padding:14px 18px;width:max-content">
        ${code}
      </div>
      <p>Ce code expire dans 10 minutes.</p>
    </div>
  `;
}

export async function POST(request: Request) {
  try {
    const { fullName, email, password } = await request.json();
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const normalizedName = String(fullName || "").trim();
    const rawPassword = String(password || "");

    if (!normalizedName || !normalizedEmail || rawPassword.length < 8 || rawPassword.length > 128) {
      return NextResponse.json(
        { success: false, error: "Name, valid email, and password between 8 and 128 characters are required." },
        { status: 400 }
      );
    }

    const code = createCode();
    const sent = await sendEmail({
      to: normalizedEmail,
      subject: "Code de verification E-CITIZEN",
      html: buildVerificationEmail(normalizedName, code),
    });

    if (!sent) {
      return NextResponse.json(
        { success: false, error: "Verification email could not be sent." },
        { status: 500 }
      );
    }

    const response = NextResponse.json({
      success: true,
      email: normalizedEmail,
      message: "Verification code sent.",
    });

    response.cookies.set(
      SIGNUP_COOKIE,
      createSignupToken({
        fullName: normalizedName,
        email: normalizedEmail,
        password: rawPassword,
        codeHash: hashSignupCode(code),
      }),
      {
        httpOnly: true,
        sameSite: "lax",
        secure: new URL(request.url).protocol === "https:",
        maxAge: SIGNUP_MAX_AGE,
        path: "/",
      }
    );

    return response;
  } catch (error: any) {
    console.error("Signup verification request failed:", error);
    return NextResponse.json(
      { success: false, error: "An internal error occurred. Please try again." },
      { status: 500 }
    );
  }
}
