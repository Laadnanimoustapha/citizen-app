/**
 * Resend email utility — uses the raw REST API so no SDK installation is needed.
 * All configuration is read from environment variables.
 */

const RESEND_API_URL = "https://api.resend.com/emails";
// Resend requires a verified domain for custom senders.
// Until ecitizen.gov.ma is verified in the Resend dashboard,
// use the shared Resend sandbox sender (works with any destination).
const FROM_ADDRESS = "E-CITIZEN <onboarding@resend.dev>";

export interface EmailAttachment {
  filename: string;
  /** Base64-encoded file content */
  content: string;
}

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  attachments?: EmailAttachment[];
}

/**
 * Sends a transactional email via Resend.
 * Returns true on success, false on failure (never throws — caller decides how to handle).
 */
export async function sendEmail(options: SendEmailOptions): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.error("[Resend] RESEND_API_KEY is not set.");
    return false;
  }

  const body: Record<string, unknown> = {
    from: FROM_ADDRESS,
    to: [options.to],
    subject: options.subject,
    html: options.html,
  };

  if (options.attachments && options.attachments.length > 0) {
    body.attachments = options.attachments.map((a) => ({
      filename: a.filename,
      content: a.content,
    }));
  }

  try {
    const response = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error(
        `[Resend] API error — HTTP ${response.status} — body: ${errorBody}`
      );
      return false;
    }

    const successBody = await response.json().catch(() => ({}));
    console.log("[Resend] Email sent successfully. ID:", (successBody as any).id ?? "unknown");

    return true;
  } catch (err) {
    console.error("[Resend] Network error while sending email:", err);
    return false;
  }
}
