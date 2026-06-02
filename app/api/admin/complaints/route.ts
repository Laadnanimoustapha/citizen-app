import { NextResponse } from "next/server";
import { getAuthSessionFromCookieHeader } from "@/lib/authSession";
import { getAdminBackendHeaders } from "@/lib/adminAuth";

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export async function GET(request: Request) {
  // Server-side session guard — middleware already runs for page routes,
  // but API routes need their own check.
  const session = getAuthSessionFromCookieHeader(request.headers.get("cookie"));
  if (!session || session.role !== "admin") {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "";
    const search = searchParams.get("search") || "";
    const ministry = searchParams.get("ministry") || "";

    const backendUrl = process.env.HF_BACKEND_URL;

    const queryParams = new URLSearchParams();
    if (status) queryParams.append("status_filter", status);
    if (search) queryParams.append("search_query", search);
    if (ministry) queryParams.append("ministry_filter", ministry);

    const complaintsUrl = `${backendUrl}/admin/complaints?${queryParams.toString()}`;

    const response = await fetch(complaintsUrl, {
      method: "GET",
      headers: getAdminBackendHeaders(),
      next: { revalidate: 0 },
    });

    if (!response.ok) {
      console.error(`[Admin] Backend complaints error: HTTP ${response.status}`);
      return NextResponse.json(
        { success: false, error: "Failed to fetch complaints." },
        { status: response.status }
      );
    }

    const result = await response.json();
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Next.js admin complaints proxy failed:", error);
    return NextResponse.json(
      { success: false, error: "An internal error occurred." },
      { status: 500 }
    );
  }
}
