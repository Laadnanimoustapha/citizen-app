import crypto from "crypto";

export type GoogleUserRole = "admin" | "citizen";

export interface GoogleSessionPayload {
  success: true;
  full_name: string;
  email: string;
  role: GoogleUserRole;
  codeHash?: string;
  exp: number;
}

function cleanEnv(value: string | undefined) {
  return (value || "").trim().replace(/^["']|["']$/g, "");
}

export function getGoogleClientId() {
  return cleanEnv(
    process.env.GOOGLE_CLIENT_ID ||
      process.env.Client_ID ||
      process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
  );
}

export function getGoogleClientSecret() {
  return cleanEnv(process.env.GOOGLE_CLIENT_SECRET || process.env.Client_secret);
}

function getConfiguredBaseUrl() {
  const rawBaseUrl = cleanEnv(
    process.env.GOOGLE_APP_URL ||
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.APP_URL ||
      process.env.NEXTAUTH_URL ||
      process.env.AUTH_URL
  );

  if (!rawBaseUrl) {
    return "";
  }

  const baseUrl = /^https?:\/\//i.test(rawBaseUrl) ? rawBaseUrl : `https://${rawBaseUrl}`;

  try {
    return new URL(baseUrl).origin;
  } catch {
    return rawBaseUrl.replace(/\/+$/, "");
  }
}

export function getGoogleRedirectUri(requestOrigin: string) {
  const explicitRedirectUri = cleanEnv(process.env.GOOGLE_REDIRECT_URI);

  if (explicitRedirectUri) {
    return explicitRedirectUri;
  }

  const configuredBaseUrl = getConfiguredBaseUrl();
  const origin = configuredBaseUrl || requestOrigin;

  return `${origin.replace(/\/+$/, "")}/api/auth/google/callback`;
}

export function getGoogleSessionSecret(): string {
  const secret = cleanEnv(
    process.env.GOOGLE_SESSION_SECRET ||
      process.env.AUTH_SESSION_SECRET ||
      process.env.NEXTAUTH_SECRET ||
      process.env.AUTH_SECRET
  );

  if (!secret) {
    throw new Error(
      "GOOGLE_SESSION_SECRET is not set. " +
      "Add it to your Vercel environment variables."
    );
  }

  return secret;
}

export function getGoogleAdminEmails() {
  const raw = cleanEnv(process.env.GOOGLE_ADMIN_EMAILS || process.env.ADMIN_EMAILS);
  return raw
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function getGoogleRole(email: string): GoogleUserRole {
  return getGoogleAdminEmails().includes(email.toLowerCase()) ? "admin" : "citizen";
}

function toBase64Url(input: string | Buffer) {
  const buffer = Buffer.isBuffer(input) ? input : Buffer.from(input, "utf8");
  return buffer
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function fromBase64Url(input: string) {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padding = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + padding, "base64").toString("utf8");
}

function sign(value: string) {
  const secret = getGoogleSessionSecret();

  if (!secret) {
    throw new Error("Missing Google session secret");
  }

  return toBase64Url(crypto.createHmac("sha256", secret).update(value).digest());
}

export function createGoogleSession(payload: Omit<GoogleSessionPayload, "success" | "exp">) {
  const body = toBase64Url(
    JSON.stringify({
      success: true,
      ...payload,
      exp: Math.floor(Date.now() / 1000) + 300,
    } satisfies GoogleSessionPayload)
  );

  return `${body}.${sign(body)}`;
}

export function verifyGoogleSession(value: string): GoogleSessionPayload {
  const [body, signature] = value.split(".");

  if (!body || !signature) {
    throw new Error("Invalid Google session");
  }

  const expected = sign(body);
  const providedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  if (
    providedBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(providedBuffer, expectedBuffer)
  ) {
    throw new Error("Invalid Google session signature");
  }

  const payload = JSON.parse(fromBase64Url(body)) as GoogleSessionPayload;

  if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
    throw new Error("Expired Google session");
  }

  return payload;
}
