import { NextResponse } from "next/server";
import { getPool } from "../../../../../lib/db";
import { sendEmail } from "../../../../../lib/mailer";

/**
 * GET /api/debug/status-email?id=123
 * Tests the full status email flow: DB lookup + email send.
 * Remove before final production launch.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json(
      { error: "Missing ?id= query param. Example: /api/debug/status-email?id=5" },
      { status: 400 }
    );
  }

  try {
    const pool = getPool();
    const [rows]: any = await pool.execute(
      "SELECT id, reference_number, full_name, email FROM complaints WHERE id = ?",
      [id]
    );

    const complaint = rows[0];
    if (!complaint) {
      return NextResponse.json({ error: `No complaint found with id=${id}` }, { status: 404 });
    }

    const sent = await sendEmail({
      to: complaint.email,
      subject: `[DEBUG] Status Email Test — ${complaint.reference_number}`,
      html: `
        <p>This is a debug test of the status email flow.</p>
        <p><strong>Complaint ID:</strong> ${complaint.id}</p>
        <p><strong>Reference:</strong> ${complaint.reference_number}</p>
        <p><strong>Name:</strong> ${complaint.full_name}</p>
        <p><strong>Email:</strong> ${complaint.email}</p>
        <p><strong>Time:</strong> ${new Date().toISOString()}</p>
      `
    });

    return NextResponse.json({
      success: true,
      complaint: {
        id: complaint.id,
        reference_number: complaint.reference_number,
        full_name: complaint.full_name,
        email: complaint.email
      },
      emailSent: sent
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
