import { NextResponse } from "next/server";
import { AUTH_SESSION_COOKIE } from "@/lib/authSession";

export async function POST(request: Request) {
  const response = NextResponse.json({ success: true });

  response.cookies.set(AUTH_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: new URL(request.url).protocol === "https:",
    maxAge: 0,
    path: "/",
  });

  return response;
}
