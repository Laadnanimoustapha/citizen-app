import crypto from "crypto";

export const SIGNUP_COOKIE = "ecitizen_signup";
export const SIGNUP_MAX_AGE = 10 * 60;

export interface PendingSignup {
  fullName: string;
  email: string;
  password: string;
  codeHash: string;
  exp: number;
}

function getSecret() {
  return (
    process.env.AUTH_SESSION_SECRET ||
    process.env.GOOGLE_SESSION_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    process.env.AUTH_SECRET ||
    "ecitizen-local-signup-secret"
  );
}

function getKey() {
  return crypto.createHash("sha256").update(getSecret()).digest();
}

function toBase64Url(input: Buffer) {
  return input.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(input: string) {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padding = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + padding, "base64");
}

export function hashSignupCode(code: string) {
  return crypto.createHash("sha256").update(code.trim()).digest("hex");
}

export function createSignupToken(payload: Omit<PendingSignup, "exp">) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getKey(), iv);
  const plaintext = JSON.stringify({
    ...payload,
    email: payload.email.trim().toLowerCase(),
    exp: Math.floor(Date.now() / 1000) + SIGNUP_MAX_AGE,
  } satisfies PendingSignup);

  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return [toBase64Url(iv), toBase64Url(authTag), toBase64Url(encrypted)].join(".");
}

export function verifySignupToken(value: string | undefined | null): PendingSignup | null {
  if (!value) return null;

  const [ivPart, authTagPart, encryptedPart] = value.split(".");
  if (!ivPart || !authTagPart || !encryptedPart) return null;

  try {
    const decipher = crypto.createDecipheriv("aes-256-gcm", getKey(), fromBase64Url(ivPart));
    decipher.setAuthTag(fromBase64Url(authTagPart));

    const decrypted = Buffer.concat([
      decipher.update(fromBase64Url(encryptedPart)),
      decipher.final(),
    ]).toString("utf8");

    const payload = JSON.parse(decrypted) as PendingSignup;
    if (!payload.email || !payload.password || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
