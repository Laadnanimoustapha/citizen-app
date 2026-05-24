import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const backendUrl = process.env.HF_BACKEND_URL || "https://dfifa-stage-backend.hf.space";
    const attachmentsUrl = `${backendUrl}/admin/complaints/${id}/attachments`;

    const response = await fetch(attachmentsUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json"
      },
      next: { revalidate: 0 }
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
    console.error("Next.js admin attachments proxy failed:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
