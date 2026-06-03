import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export async function GET(
  request: Request,
  { params }: { params: { ref: string } }
) {
  try {
    const { ref } = params;
    const backendUrl = process.env.HF_BACKEND_URL;
    const trackUrl = `${backendUrl}/complaints/track/${ref}`;

    const response = await fetch(trackUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json"
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: "Complaint not found or backend error" },
        { status: response.status }
      );
    }

    const result = await response.json();

    if (result.success && result.data) {
      const { resolution_details, signatory, ...publicData } = result.data;

      return NextResponse.json({
        success: true,
        data: publicData,
      });
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Next.js tracking handler failed:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
