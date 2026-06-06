import crypto from "crypto";
import { NextResponse } from "next/server";
import { generateComplaintPDFBuffer } from "../../../../lib/pdfGenerator";
import { sendEmail } from "../../../../lib/mailer";
import { buildComplaintConfirmationEmail } from "../../../../lib/emailTemplates";
import { getAuthSessionFromCookieHeader } from "@/lib/authSession";

export async function POST(request: Request) {
  try {
    const session = getAuthSessionFromCookieHeader(request.headers.get("cookie"));

    if (!session || session.role !== "citizen") {
      return NextResponse.json(
        { success: false, error: "Login required before submitting a complaint." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { fullName, cin, phone, compType, subject, description, files } = body;
    const email = session.email;

    // 1. Generate reference number CIT-2026-XXXX in Next.js
    const randomId = crypto.randomBytes(3).toString("hex").toUpperCase();
    const referenceNumber = `CIT-2026-${randomId}`;

    // 2. Generate PDF using our pdfGenerator
    const appHost = new URL(request.url).origin;
    const pdfBuffer = await generateComplaintPDFBuffer({
      fullName,
      cin,
      phone,
      email,
      compType,
      subject,
      description,
      referenceNumber,
      appHost,
    });

    const pdfBase64 = pdfBuffer.toString("base64");

    // 3. Forward request to HuggingFace FastAPI Backend
    const backendUrl = process.env.HF_BACKEND_URL;
    const submitUrl = `${backendUrl}/complaints/submit`;

    const payload = {
      fullName,
      cin,
      phone,
      email,
      compType,
      subject,
      description,
      referenceNumber,
      pdf: {
        name: `plainte_${referenceNumber}.pdf`,
        base64: pdfBase64,
      },
      files: files || [],
    };

    const response = await fetch(submitUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      // Log the full detail so it appears in Vercel function logs
      console.error(
        `[Submit] Backend rejected — HTTP ${response.status} — url: ${submitUrl} — body: ${errorText}`
      );
      // Parse FastAPI validation detail if available
      let detail = errorText;
      try {
        const parsed = JSON.parse(errorText);
        if (response.status === 422 && Array.isArray(parsed?.detail)) {
          const messages = parsed.detail.map((err: any) => {
            const field = err.loc && err.loc.length > 1 ? err.loc[err.loc.length - 1] : 'Champ';
            const fieldNames: Record<string, string> = {
              "description": "La description",
              "cin": "Le numéro CIN",
              "phone": "Le numéro de téléphone",
              "fullName": "Le nom complet",
              "subject": "Le sujet"
            };
            const fieldName = fieldNames[field] || field;
            if (err.type === "string_too_short" && err.ctx?.min_length) {
              return `${fieldName} doit contenir au moins ${err.ctx.min_length} caractères.`;
            }
            if (err.type === "string_too_long" && err.ctx?.max_length) {
              return `${fieldName} ne doit pas dépasser ${err.ctx.max_length} caractères.`;
            }
            return `${fieldName}: ${err.msg}`;
          });
          detail = messages.join(" | ");
        } else {
          detail = typeof parsed?.detail === "string" ? parsed.detail : JSON.stringify(parsed?.detail ?? parsed, null, 2);
        }
      } catch {}
      return NextResponse.json(
        { success: false, error: detail },
        { status: response.status }
      );
    }

    const result = await response.json();

    if (result.success) {
      result.pdfBase64 = pdfBase64;

      // 4. Send confirmation email with PDF attachment
      const submittedAt = new Date().toLocaleDateString("fr-MA", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Africa/Casablanca",
      });

      try {
        const emailSent = await sendEmail({
          to: email,
          subject: `Confirmation de reclamation — ${referenceNumber}`,
          html: buildComplaintConfirmationEmail({
            fullName,
            referenceNumber,
            compType,
            subject,
            submittedAt,
          }),
          attachments: [
            {
              filename: `recepisse_${referenceNumber}.pdf`,
              content: pdfBase64,
            },
          ],
        });

        if (!emailSent) {
          console.warn(
            `[Submit] Complaint ${referenceNumber} saved but confirmation email failed for ${email}.`
          );
        }
      } catch (emailErr) {
        // Never block the response — the dossier is already recorded
        console.error("[Submit] Unexpected email error:", emailErr);
      }
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Next.js submit handler failed:", error);
    return NextResponse.json(
      { success: false, error: "An internal error occurred. Please try again." },
      { status: 500 }
    );
  }
}
