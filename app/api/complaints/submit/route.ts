import { NextResponse } from "next/server";
import { generateComplaintPDFBuffer } from "../../../../lib/pdfGenerator";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { fullName, cin, phone, email, compType, ministry, description, files } = body;

    // 1. Generate reference number CIT-2026-XXXX in Next.js
    const randomId = Math.floor(1000 + Math.random() * 9000).toString();
    const referenceNumber = `CIT-2026-${randomId}`;

    // 2. Generate PDF using our pdfGenerator
    const appHost = new URL(request.url).origin;
    const pdfBuffer = await generateComplaintPDFBuffer({
      fullName,
      cin,
      phone,
      email,
      compType,
      ministry,
      description,
      referenceNumber,
      appHost,
    });

    const pdfBase64 = pdfBuffer.toString("base64");

    // 3. Forward request to HuggingFace FastAPI Backend
    const backendUrl = process.env.HF_BACKEND_URL || "https://dfifa-stage-backend.hf.space";
    const submitUrl = `${backendUrl}/complaints/submit`;

    const payload = {
      fullName,
      cin,
      phone,
      email,
      compType,
      ministry,
      description,
      referenceNumber,
      pdf: {
        name: `plainte_${referenceNumber}.pdf`,
        base64: pdfBase64
      },
      files: files || []
    };

    const response = await fetch(submitUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { success: false, error: `Backend error: ${errorText}` },
        { status: response.status }
      );
    }

    const result = await response.json();
    if (result.success) {
      result.pdfBase64 = pdfBase64;
    }
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Next.js submit handler failed:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
