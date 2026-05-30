import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const backendUrl = process.env.HF_BACKEND_URL;

    if (!backendUrl) {
      return NextResponse.json(
        { success: false, error: "Backend URL is not configured." },
        { status: 500 }
      );
    }

    const response = await fetch(`${backendUrl}/auth/password/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        length: Number(body.length) || 20,
        temperature: Number(body.temperature) || 0.4,
      }),
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok || !result.success) {
      return NextResponse.json(
        { success: false, error: result.detail || result.error || "AI password generation failed." },
        { status: response.status || 500 }
      );
    }

    return NextResponse.json({
      success: true,
      password: result.password,
    });
  } catch (error: any) {
    console.error("Next.js AI password generation proxy failed:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
