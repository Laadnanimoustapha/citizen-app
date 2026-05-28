import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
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

    // Send email notification BEFORE returning (fire-and-forget IIFE does not
    // work on Vercel — function is killed once return executes).
    if (result.success) {
      try {
        const pool = getPool();
        const [rows]: any = await pool.execute(
          "SELECT reference_number, full_name, email FROM complaints WHERE id = ?",
          [id]
        );
        const complaint = rows[0];

        console.log("[Status] DB lookup for id", id, "->", complaint ? complaint.email : "NOT FOUND");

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
              html: emailHtml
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
