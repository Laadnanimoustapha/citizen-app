import { NextResponse } from "next/server";
import {
  AUTH_SESSION_COOKIE,
  AUTH_SESSION_MAX_AGE,
  createAuthSession,
} from "@/lib/authSession";
import {
  hashSignupCode,
  SIGNUP_COOKIE,
  verifySignupToken,
} from "@/lib/signupVerification";

export async function POST(request: Request) {
  try {
    const { code } = await request.json();
    const pendingSignup = verifySignupToken(
      request.headers
        .get("cookie")
        ?.split(";")
        .map((cookie) => cookie.trim())
        .find((cookie) => cookie.startsWith(`${SIGNUP_COOKIE}=`))
        ?.slice(SIGNUP_COOKIE.length + 1)
    );

    if (!pendingSignup) {
      return NextResponse.json(
        { success: false, error: "Verification session expired. Please request a new code." },
        { status: 400 }
      );
    }

    if (hashSignupCode(String(code || "")) !== pendingSignup.codeHash) {
      return NextResponse.json(
        { success: false, error: "Invalid verification code." },
        { status: 400 }
      );
    }

    const backendUrl = process.env.HF_BACKEND_URL;
    const registerUrl = `${backendUrl}/auth/register`;

    const backendResponse = await fetch(registerUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fullName: pendingSignup.fullName,
        email: pendingSignup.email,
        password: pendingSignup.password,
      }),
    });

    if (!backendResponse.ok) {
      const errorText = await backendResponse.text();
      let errorMessage = "Account could not be created.";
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
        role: "citizen",
      }),
      {
        httpOnly: true,
        sameSite: "lax",
        secure: new URL(request.url).protocol === "https:",
        maxAge: AUTH_SESSION_MAX_AGE,
        path: "/",
      }
    );

    response.cookies.set(SIGNUP_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: new URL(request.url).protocol === "https:",
      maxAge: 0,
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("Signup verification failed:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
