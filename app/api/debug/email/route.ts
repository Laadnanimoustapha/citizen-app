import { NextResponse } from "next/server";

/**
 * This debug endpoint has been disabled before production deployment.
 * It was used to verify Nodemailer configuration during development.
 * Do not re-enable without adding authentication.
 */
export async function GET() {
  return NextResponse.json(
    { error: "This endpoint is disabled in production." },
    { status: 410 }
  );
}
