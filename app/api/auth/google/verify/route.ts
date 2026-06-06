import { NextResponse } from "next/server";
import {
  AUTH_SESSION_COOKIE,
  AUTH_SESSION_MAX_AGE,
  createAuthSession,
} from "@/lib/authSession";
import { verifyGoogleSession } from "@/lib/googleOAuth";

export async function POST(request: Request) {
  try {
    const { code } = await request.json();

    const pendingSession = request.headers
      .get("cookie")
      ?.split(";")
      .map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith("google_verify_session="))
      ?.slice("google_verify_session=".length);

    if (!pendingSession) {
      return NextResponse.json(
        { success: false, error: "Verification session expired. Please sign in with Google again." },
        { status: 400 }
      );
    }

    let payload;
    try {
      payload = verifyGoogleSession(pendingSession);
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid Google session." },
        { status: 400 }
      );
    }

    const backendUrl = process.env.HF_BACKEND_URL;
    const backendResponse = await fetch(`${backendUrl}/auth/google/verify-code`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: payload.full_name,
        email: payload.email,
        role: payload.role,
        code: String(code || ""),
      }),
    });

    if (!backendResponse.ok) {
      const errorText = await backendResponse.text();
      let errorMessage = "Invalid verification code.";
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
      AUTH_SESSION_COOKIE,
      createAuthSession({
        email: result.email,
        full_name: result.full_name,
        role: result.role,
      }),
      {
        httpOnly: true,
        sameSite: "lax",
        secure: new URL(request.url).protocol === "https:",
        maxAge: AUTH_SESSION_MAX_AGE,
        path: "/",
      }
    );

    response.cookies.set("google_verify_session", "", {
      httpOnly: true,
      sameSite: "lax",
      secure: new URL(request.url).protocol === "https:",
      maxAge: 0,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Google OTP verification failed:", error);
    return NextResponse.json(
      { success: false, error: "An internal error occurred. Please try again." },
      { status: 500 }
    );
  }
}
