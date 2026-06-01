import { NextResponse } from "next/server";

/**
 * This legacy endpoint has been superseded by the OTP-based Google verification flow
 * (POST /api/auth/google/verify). It is disabled to prevent session bypass.
 */
export async function GET() {
  return NextResponse.json(
    { success: false, error: "This endpoint is no longer active." },
    { status: 410 }
  );
}
