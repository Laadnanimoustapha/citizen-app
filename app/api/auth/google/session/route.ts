import { NextRequest, NextResponse } from "next/server";
import {
  AUTH_SESSION_COOKIE,
  AUTH_SESSION_MAX_AGE,
  createAuthSession,
} from "@/lib/authSession";
import { verifyGoogleSession } from "@/lib/googleOAuth";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const sessionValue = request.cookies.get("google_login_result")?.value;
  const response = NextResponse.json(
    { success: false, error: "Google session not found" },
    { status: 401 }
  );

  response.cookies.set("google_login_result", "", {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 0,
    path: "/api/auth/google/session",
  });

  if (!sessionValue) {
    return response;
  }

  try {
    const session = verifyGoogleSession(sessionValue);
    const successResponse = NextResponse.json(session);

    successResponse.cookies.set(
      AUTH_SESSION_COOKIE,
      createAuthSession({
        email: session.email,
        full_name: session.full_name,
        role: session.role,
      }),
      {
        httpOnly: true,
        sameSite: "lax",
        secure: request.nextUrl.protocol === "https:",
        maxAge: AUTH_SESSION_MAX_AGE,
        path: "/",
      }
    );

    successResponse.cookies.set("google_login_result", "", {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 0,
      path: "/api/auth/google/session",
    });

    return successResponse;
  } catch (error) {
    console.error("Google session verification failed:", error);
    return response;
  }
}
