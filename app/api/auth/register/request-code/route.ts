import { NextResponse } from "next/server";
import {
  createSignupToken,
  SIGNUP_COOKIE,
  SIGNUP_MAX_AGE,
} from "@/lib/signupVerification";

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

    const backendUrl = process.env.HF_BACKEND_URL;
    const backendResponse = await fetch(`${backendUrl}/auth/register/request-code`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: normalizedName,
        email: normalizedEmail,
        password: rawPassword,
      }),
    });

    if (!backendResponse.ok) {
      const errorText = await backendResponse.text();
      let errorMessage = "Verification email could not be sent.";
      try {
        const parsed = JSON.parse(errorText);
        errorMessage = parsed?.detail || parsed?.error || errorMessage;
      } catch {
        errorMessage = errorText || errorMessage;
      }

      return NextResponse.json(
        { success: false, error: errorMessage },
        { status: backendResponse.status }
      );
    }

    const result = await backendResponse.json();
    const response = NextResponse.json(result);

    response.cookies.set(
      SIGNUP_COOKIE,
      createSignupToken({
        fullName: normalizedName,
        email: normalizedEmail,
        password: rawPassword,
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
