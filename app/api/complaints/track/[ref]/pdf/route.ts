import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { generateResolutionPDFBuffer } from "@/lib/pdfGenerator";

export async function GET(
  request: Request,
  { params }: { params: { ref: string } }
) {
  try {
    const { ref } = params;
    const pool = getPool();
    const [rows]: any = await pool.execute(
      "SELECT reference_number, full_name, cin, phone, email, complaint_type, ministry, description, status, resolution_details, signatory FROM complaints WHERE reference_number = ?",
      [ref]
    );

    const complaint = rows[0];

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
