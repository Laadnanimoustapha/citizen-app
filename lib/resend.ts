/**
 * Resend email utility — uses the raw REST API so no SDK installation is needed.
 * All configuration is read from environment variables.
 */

const RESEND_API_URL = "https://api.resend.com/emails";

/**
 * FROM address resolution:
 * - Set RESEND_FROM_EMAIL in Vercel env vars once your domain is verified on resend.com/domains
 * - Example value: "E-CITIZEN <noreply@yourdomain.com>"
 * - Without a verified domain, onboarding@resend.dev ONLY delivers to the Resend account owner.
 */
function getFromAddress(): string {
  const fromEnv = process.env.RESEND_FROM_EMAIL;
  if (fromEnv) return fromEnv;
  console.warn(
    "[Resend] RESEND_FROM_EMAIL is not set. Using sandbox sender onboarding@resend.dev — " +
    "emails will ONLY be delivered to the Resend account owner email. " +
    "Set RESEND_FROM_EMAIL to a verified domain address to send to any recipient."
  );
  return "E-CITIZEN <onboarding@resend.dev>";
}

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
    from: getFromAddress(),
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
