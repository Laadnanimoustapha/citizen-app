import { NextResponse } from "next/server";
import { getAuthSessionFromCookieHeader } from "@/lib/authSession";
import { getAdminBackendHeaders } from "@/lib/adminAuth";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = getAuthSessionFromCookieHeader(request.headers.get("cookie"));
  if (!session || session.role !== "admin") {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = params;
    const backendUrl = process.env.HF_BACKEND_URL;
    const attachmentsUrl = `${backendUrl}/admin/complaints/${id}/attachments`;

    const response = await fetch(attachmentsUrl, {
      method: "GET",
      headers: getAdminBackendHeaders(),
      next: { revalidate: 0 },
    });

    if (!response.ok) {
      console.error(`[Admin] Backend attachments error: HTTP ${response.status}`);
      return NextResponse.json(
        { success: false, error: "Failed to fetch attachments." },
        { status: response.status }
      );
    }

    const result = await response.json();
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Next.js admin attachments proxy failed:", error);
    return NextResponse.json(
      { success: false, error: "An internal error occurred." },
      { status: 500 }
    );
  }
}
