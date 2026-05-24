import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: { ref: string } }
) {
  try {
    const { ref } = params;
    const backendUrl = process.env.HF_BACKEND_URL || "https://dfifa-stage-backend.hf.space";
    const trackUrl = `${backendUrl}/complaints/track/${ref}`;

    const response = await fetch(trackUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: "Complaint not found or backend error" },
        { status: response.status }
      );
    }

    const result = await response.json();
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Next.js tracking handler failed:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
