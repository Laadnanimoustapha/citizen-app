import { NextResponse } from "next/server";
import { generateResolutionPDFBuffer } from "@/lib/pdfGenerator";

export async function GET(
  request: Request,
  { params }: { params: { ref: string } }
) {
  try {
    const { ref } = params;
    
    // Fetch full complaint data from backend using internal route
    const backendUrl = process.env.HF_BACKEND_URL;
    const internalToken = process.env.HF_READ_TKEN || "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";
    const internalUrl = `${backendUrl}/internal/complaints/${ref}`;
    
    const response = await fetch(internalUrl, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${internalToken}`,
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) {
      return new Response("Complaint not found", { status: 404 });
    }

    const data = await response.json();
    const complaint = data.complaint;

    if (!complaint) {
      return new Response("Complaint not found", { status: 404 });
    }

    if (complaint.status !== "resolved") {
      return new Response("Resolution document is only available for resolved complaints", { status: 403 });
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
    return new Response("Internal server error", { status: 500 });
  }
}
