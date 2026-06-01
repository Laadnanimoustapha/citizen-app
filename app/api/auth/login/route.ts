import { NextResponse } from "next/server";
import {
  AUTH_SESSION_COOKIE,
  AUTH_SESSION_MAX_AGE,
  createAuthSession,
} from "@/lib/authSession";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    const backendUrl = process.env.HF_BACKEND_URL;
    const loginUrl = `${backendUrl}/auth/login`;

    const response = await fetch(loginUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { success: false, error: "Invalid email or password" },
        { status: response.status }
      );
    }

    const result = await response.json();
    const role = result.role === "admin" ? "admin" : "citizen";
    const sessionEmail = String(result.email || email).trim().toLowerCase();
    const nextResponse = NextResponse.json({
      ...result,
      email: sessionEmail,
      role,
    });

    nextResponse.cookies.set(
      AUTH_SESSION_COOKIE,
      createAuthSession({
        email: sessionEmail,
        full_name: result.full_name,
        role,
      }),
      {
        httpOnly: true,
        sameSite: "lax",
        secure: new URL(request.url).protocol === "https:",
        maxAge: AUTH_SESSION_MAX_AGE,
        path: "/",
      }
    );

    return nextResponse;
  } catch (error: any) {
    console.error("Next.js login handler failed:", error);
    return NextResponse.json(
      { success: false, error: "An internal error occurred. Please try again." },
      { status: 500 }
    );
  }
}
