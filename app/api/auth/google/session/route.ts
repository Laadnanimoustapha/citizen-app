import { NextResponse, NextRequest } from "next/server";
import { AUTH_SESSION_COOKIE, verifyAuthSession } from "@/lib/authSession";

export async function GET(request: NextRequest) {
  const sessionValue = request.cookies.get(AUTH_SESSION_COOKIE)?.value;
  const session = verifyAuthSession(sessionValue);

  if (!session) {
    return NextResponse.json(
      { success: false, error: "No active session." },
      { status: 401 }
    );
  }

  return NextResponse.json({
    success: true,
    email: session.email,
    full_name: session.full_name,
    role: session.role,
  });
}
