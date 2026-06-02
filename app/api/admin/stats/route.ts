import { NextResponse } from "next/server";
import { getAuthSessionFromCookieHeader } from "@/lib/authSession";
import { getAdminBackendHeaders } from "@/lib/adminAuth";

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export async function GET(request: Request) {
  const session = getAuthSessionFromCookieHeader(request.headers.get("cookie"));
  if (!session || session.role !== "admin") {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const backendUrl = process.env.HF_BACKEND_URL;
    const statsUrl = `${backendUrl}/admin/stats`;

    const response = await fetch(statsUrl, {
      method: "GET",
      headers: getAdminBackendHeaders(),
      next: { revalidate: 0 },
    });

    if (!response.ok) {
      console.error(`[Admin] Backend stats error: HTTP ${response.status}`);
      return NextResponse.json(
        { success: false, error: "Failed to fetch stats." },
        { status: response.status }
      );
    }

    const result = await response.json();
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Next.js admin stats proxy failed:", error);
    return NextResponse.json(
      { success: false, error: "An internal error occurred." },
      { status: 500 }
    );
  }
}
