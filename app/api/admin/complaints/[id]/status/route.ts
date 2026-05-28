import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/mailer";
import {
  buildComplaintStatusUpdateEmail,
  buildComplaintResolvedEmail
} from "@/lib/emailTemplates";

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

    if (result.success && result.complaint) {
      try {
        const complaint = result.complaint;
        console.log("[Status] Backend lookup for id", id, "->", complaint ? complaint.email : "NOT FOUND");

        if (complaint && complaint.email) {
          const nowStr = new Date().toLocaleDateString("fr-MA", {
            day: "2-digit",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "Africa/Casablanca",
          });

          if (status === "review") {
            const emailHtml = buildComplaintStatusUpdateEmail({
              fullName: complaint.full_name,
              referenceNumber: complaint.reference_number,
              status: "review",
              updatedAt: nowStr
            });
            const sent = await sendEmail({
              to: complaint.email,
              subject: `Mise a jour de votre reclamation — ${complaint.reference_number}`,
              html: emailHtml
            });
            console.log("[Status] review email sent:", sent, "->", complaint.email);

          } else if (status === "resolved") {
            // 1. Generate the PDF
            const { generateResolutionPDFBuffer } = await import("@/lib/pdfGenerator");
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
              resolutionDetails: resolutionDetails || "Traitee et cloturee par l'administration.",
              signatory: signatory || "Administration Generale",
              resolvedAt: new Date().toLocaleDateString("fr-MA"),
              appHost
            });
            const pdfBase64 = pdfBuffer.toString("base64");

            // 2. Upload the PDF to Supabase via backend and store link in Aiven
            const uploadUrl = `${backendUrl}/admin/complaints/${id}/resolution-pdf`;
            const uploadRes = await fetch(uploadUrl, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                pdf: {
                  name: `decision_cloture_${complaint.reference_number}.pdf`,
                  base64: pdfBase64
                }
              })
            });

            if (!uploadRes.ok) {
              console.error("[Status] Failed to upload resolution PDF to backend:", await uploadRes.text());
            }

            // 3. Send the email with the attached PDF
            const emailHtml = buildComplaintResolvedEmail({
              fullName: complaint.full_name,
              referenceNumber: complaint.reference_number,
              resolutionDetails: resolutionDetails || "Traitee et cloturee par l'administration.",
              signatory: signatory || "Administration Generale",
              resolvedAt: nowStr
            });
            const sent = await sendEmail({
              to: complaint.email,
              subject: `Resolution de votre reclamation — ${complaint.reference_number}`,
              html: emailHtml,
              attachments: [
                {
                  filename: `decision_cloture_${complaint.reference_number}.pdf`,
                  content: pdfBase64,
                },
              ]
            });
            console.log("[Status] resolved email sent:", sent, "->", complaint.email);
          }
        }
      } catch (emailErr) {
        // Log but never fail the whole request over email
        console.error("[Status] Email step failed:", emailErr);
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
