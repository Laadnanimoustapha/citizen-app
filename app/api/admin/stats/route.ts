import { NextResponse } from "next/server";

export async function GET() {
  try {
    const backendUrl = process.env.HF_BACKEND_URL || "https://dfifa-stage-backend.hf.space";
    const statsUrl = `${backendUrl}/admin/stats`;

    const response = await fetch(statsUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json"
      },
      next: { revalidate: 0 } // Disable fetch caching for real-time tracking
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
    console.error("Next.js admin stats proxy failed:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
