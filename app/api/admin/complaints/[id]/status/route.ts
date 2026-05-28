import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { sendEmail } from "@/lib/mailer";
import {
  buildComplaintStatusUpdateEmail,
  buildComplaintResolvedEmail
} from "@/lib/emailTemplates";
import { generateResolutionPDFBuffer } from "@/lib/pdfGenerator";

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const { status, resolutionDetails, signatory } = await request.json();

    const backendUrl = process.env.HF_BACKEND_URL;
    const statusUrl = `${backendUrl}/admin/complaints/${id}/status`;

    const response = await fetch(statusUrl, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        status,
        resolution_details: resolutionDetails,
        signatory
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { success: false, error: `Backend error: ${errorText}` },
        { status: response.status }
      );
    }

    const result = await response.json();

    // If backend status update succeeded, handle email notifications
    if (result.success) {
      try {
        const pool = getPool();
        const [rows]: any = await pool.execute(
          "SELECT reference_number, full_name, cin, phone, email, complaint_type, ministry, description FROM complaints WHERE id = ?",
          [id]
        );
        const complaint = rows[0];

        if (complaint && complaint.email) {
          const appHost = new URL(request.url).origin;
          const nowStr = new Date().toLocaleDateString("fr-MA", {
            day: "2-digit",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "Africa/Casablanca",
          });

          if (status === "review") {
            // Send status change email
            const emailHtml = buildComplaintStatusUpdateEmail({
              fullName: complaint.full_name,
              referenceNumber: complaint.reference_number,
              status: "review",
              updatedAt: nowStr
            });

            await sendEmail({
              to: complaint.email,
              subject: `Mise a jour de votre reclamation — ${complaint.reference_number}`,
              html: emailHtml
            });
          } else if (status === "resolved") {
            // Generate resolution PDF
            const pdfBuffer = await generateResolutionPDFBuffer({
              fullName: complaint.full_name,
              cin: complaint.cin,
              phone: complaint.phone,
              email: complaint.email,
              compType: complaint.complaint_type,
              ministry: complaint.ministry,
              description: complaint.description,
              referenceNumber: complaint.reference_number,
              resolutionDetails: resolutionDetails || "Traitee et cloturee par l'administration.",
              signatory: signatory || "Administration Generale",
              resolvedAt: nowStr.split(" à")[0],
              appHost
            });

            // Send resolved email with attachment
            const emailHtml = buildComplaintResolvedEmail({
              fullName: complaint.full_name,
              referenceNumber: complaint.reference_number,
              resolutionDetails: resolutionDetails || "Traitee et cloturee par l'administration.",
              signatory: signatory || "Administration Generale",
              resolvedAt: nowStr
            });

            await sendEmail({
              to: complaint.email,
              subject: `Resolution de votre reclamation — ${complaint.reference_number}`,
              html: emailHtml,
              attachments: [
                {
                  filename: `decision_cloture_${complaint.reference_number}.pdf`,
                  content: pdfBuffer.toString("base64")
                }
              ]
            });
          }
        }
      } catch (err) {
        console.error("Failed to process status update email notification:", err);
      }
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Next.js admin status update proxy failed:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
