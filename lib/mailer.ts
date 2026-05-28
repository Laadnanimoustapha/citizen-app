import nodemailer from "nodemailer";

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
 * Sends a transactional email using Nodemailer (Gmail SMTP).
 * Returns true on success, false on failure (never throws).
 */
export async function sendEmail(options: SendEmailOptions): Promise<boolean> {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_PASS;

  if (!user || !pass) {
    console.error("[Mailer] GMAIL_USER or GMAIL_PASS is not set in .env");
    return false;
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user,
      pass,
    },
  });

  const mailOptions = {
    from: `"E-CITIZEN" <${user}>`,
    to: options.to,
    subject: options.subject,
    html: options.html,
    attachments: options.attachments?.map(a => ({
      filename: a.filename,
      content: a.content,
      encoding: "base64",
    })),
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("[Mailer] Email sent successfully. MessageId:", info.messageId);
    return true;
  } catch (error) {
    console.error("[Mailer] Error sending email:", error);
    return false;
  }
}
