import { NextResponse } from "next/server";
import { generateResolutionPDFBuffer } from "@/lib/pdfGenerator";

type RouteContext = { params: { ref: string } };

function normalizeOwnerValue(value: unknown): string {
  return String(value || "").trim().toLowerCase().replace(/\s+/g, "");
}

async function fetchInternalComplaint(ref: string) {
  const backendUrl = process.env.HF_BACKEND_URL;
  const adminSecret = process.env.ADMIN_API_SECRET;

  if (!adminSecret) {
    console.error("Missing ADMIN_API_SECRET");
    return null;
  }

  const internalUrl = `${backendUrl}/internal/complaints/${ref}`;

  const response = await fetch(internalUrl, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${adminSecret}`,
      "Content-Type": "application/json"
    }
  });

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  return data.complaint || null;
}

function isSubmitter(complaint: any, verificationValue: unknown): boolean {
  const submittedValue = normalizeOwnerValue(verificationValue);
  if (!submittedValue) return false;

  return [complaint.email, complaint.cin].some(
    (value) => normalizeOwnerValue(value) === submittedValue
  );
}

export async function GET() {
  return NextResponse.json(
    { success: false, error: "Submitter verification is required to download this PDF." },
    { status: 403 }
  );
}

export async function POST(
  request: Request,
  { params }: RouteContext
) {
  try {
    const { ref } = params;
    const body = await request.json().catch(() => ({}));
    const verificationValue = body?.verificationValue;

    if (!verificationValue || typeof verificationValue !== "string") {
      return NextResponse.json(
        { success: false, error: "Verification value is required." },
        { status: 400 }
      );
    }

    const complaint = await fetchInternalComplaint(ref);

    if (!complaint) {
      return NextResponse.json(
        { success: false, error: "Complaint not found." },
        { status: 404 }
      );
    }

    if (complaint.status !== "resolved") {
      return NextResponse.json(
        { success: false, error: "Resolution document is only available for resolved complaints." },
        { status: 403 }
      );
    }

    if (!isSubmitter(complaint, verificationValue)) {
      return NextResponse.json(
        { success: false, error: "Submitter verification failed." },
        { status: 403 }
      );
    }

    const appHost = new URL(request.url).origin;
    const pdfBuffer = await generateResolutionPDFBuffer({
      fullName: complaint.full_name,
      cin: complaint.cin,
      phone: complaint.phone,
      email: complaint.email,
      compType: complaint.complaint_type,
      ministry: complaint.ministry,
      description: complaint.description,
      referenceNumber: complaint.reference_number,
      resolutionDetails: complaint.resolution_details || "Traitee et cloturee par l'administration.",
      signatory: complaint.signatory || "Administration Generale",
      resolvedAt: new Date().toLocaleDateString("fr-MA"),
      appHost
    });

    return new Response(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="decision_cloture_${ref}.pdf"`,
      },
    });
  } catch (error: any) {
    console.error("Failed to generate track resolution PDF:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
