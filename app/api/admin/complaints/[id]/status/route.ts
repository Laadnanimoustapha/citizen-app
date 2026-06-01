import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/mailer";
import {
  buildComplaintStatusUpdateEmail,
  buildComplaintResolvedEmail,
} from "@/lib/emailTemplates";
import { getAuthSessionFromCookieHeader } from "@/lib/authSession";
import { getAdminBackendHeaders } from "@/lib/adminAuth";

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = getAuthSessionFromCookieHeader(request.headers.get("cookie"));
  if (!session || session.role !== "admin") {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = params;
    const { status, resolutionDetails, signatory } = await request.json();

    const backendUrl = process.env.HF_BACKEND_URL;
    const statusUrl = `${backendUrl}/admin/complaints/${id}/status`;

    const response = await fetch(statusUrl, {
      method: "PUT",
      headers: getAdminBackendHeaders(),
      body: JSON.stringify({
        status,
        resolution_details: resolutionDetails,
        signatory,
      }),
    });

    if (!response.ok) {
      console.error(`[Admin] Backend status update error: HTTP ${response.status}`);
      return NextResponse.json(
        { success: false, error: "Failed to update complaint status." },
        { status: response.status }
      );
    }

    const result = await response.json();

    if (result.success && result.complaint) {
      try {
        const complaint = result.complaint;
        // Log reference number only — not PII like email
        console.log("[Status] Sending notification for", complaint.reference_number);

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
              updatedAt: nowStr,
            });
            const sent = await sendEmail({
              to: complaint.email,
              subject: `Mise a jour de votre reclamation — ${complaint.reference_number}`,
              html: emailHtml,
            });
            console.log("[Status] Review notification dispatched:", sent, "— ref:", complaint.reference_number);
          } else if (status === "resolved") {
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
              appHost,
            });
            const pdfBase64 = pdfBuffer.toString("base64");

            const uploadUrl = `${backendUrl}/admin/complaints/${id}/resolution-pdf`;
            const uploadRes = await fetch(uploadUrl, {
              method: "POST",
              headers: getAdminBackendHeaders(),
              body: JSON.stringify({
                pdf: {
                  name: `decision_cloture_${complaint.reference_number}.pdf`,
                  base64: pdfBase64,
                },
              }),
            });

            if (!uploadRes.ok) {
              console.error("[Status] Failed to upload resolution PDF — ref:", complaint.reference_number);
            }

            const emailHtml = buildComplaintResolvedEmail({
              fullName: complaint.full_name,
              referenceNumber: complaint.reference_number,
              resolutionDetails: resolutionDetails || "Traitee et cloturee par l'administration.",
              signatory: signatory || "Administration Generale",
              resolvedAt: nowStr,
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
              ],
            });
            console.log("[Status] Resolved notification dispatched:", sent, "— ref:", complaint.reference_number);
          }
        }
      } catch (emailErr) {
        console.error("[Status] Email notification failed:", emailErr);
      }
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Next.js admin status update proxy failed:", error);
    return NextResponse.json(
      { success: false, error: "An internal error occurred." },
      { status: 500 }
    );
  }
}
