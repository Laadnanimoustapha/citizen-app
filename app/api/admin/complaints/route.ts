import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "";
    const search = searchParams.get("search") || "";
    const ministry = searchParams.get("ministry") || "";

    const backendUrl = process.env.HF_BACKEND_URL || "https://dfifa-stage-backend.hf.space";
    
    const queryParams = new URLSearchParams();
    if (status) queryParams.append("status_filter", status);
    if (search) queryParams.append("search_query", search);
    if (ministry) queryParams.append("ministry_filter", ministry);

    const complaintsUrl = `${backendUrl}/admin/complaints?${queryParams.toString()}`;

    const response = await fetch(complaintsUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json"
      },
      next: { revalidate: 0 } // Real-time direct dispatch
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { success: false, error: `Backend error: ${errorText}` },
        { status: response.status }
      );
    }

    const result = await response.json();
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Next.js admin complaints proxy failed:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
