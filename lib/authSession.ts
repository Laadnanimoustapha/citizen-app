import crypto from "crypto";

export const AUTH_SESSION_COOKIE = "ecitizen_session";
export const AUTH_SESSION_MAX_AGE = 60 * 60 * 24 * 7;

export type AuthRole = "admin" | "citizen";

export interface AuthSessionPayload {
  email: string;
  full_name?: string;
  role: AuthRole;
  exp: number;
}

function cleanEnv(value: string | undefined) {
  return (value || "").trim().replace(/^["']|["']$/g, "");
}

function getSessionSecret(): string {
  const secret =
    cleanEnv(process.env.AUTH_SESSION_SECRET) ||
    cleanEnv(process.env.NEXTAUTH_SECRET) ||
    cleanEnv(process.env.AUTH_SECRET);

  if (!secret) {
    throw new Error(
      "AUTH_SESSION_SECRET is not set. " +
      "Add it to your Vercel environment variables before deploying."
    );
  }

  return secret;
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
  return toBase64Url(
    crypto.createHmac("sha256", getSessionSecret()).update(value).digest()
  );
}

export function createAuthSession(
  payload: Omit<AuthSessionPayload, "exp">,
  maxAge = AUTH_SESSION_MAX_AGE
) {
  const body = toBase64Url(
    JSON.stringify({
      ...payload,
      email: payload.email.trim().toLowerCase(),
      exp: Math.floor(Date.now() / 1000) + maxAge,
    } satisfies AuthSessionPayload)
  );

  return `${body}.${sign(body)}`;
}

export function verifyAuthSession(value: string | undefined | null): AuthSessionPayload | null {
  if (!value) return null;

  const [body, signature] = value.split(".");
  if (!body || !signature) return null;

  const expected = sign(body);
  const providedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  if (
    providedBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(providedBuffer, expectedBuffer)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(fromBase64Url(body)) as AuthSessionPayload;
    if (!payload.email || !payload.role || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export function getAuthSessionFromCookieHeader(cookieHeader: string | null) {
  const sessionCookie = (cookieHeader || "")
    .split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${AUTH_SESSION_COOKIE}=`));

  if (!sessionCookie) return null;

  const rawValue = sessionCookie.slice(AUTH_SESSION_COOKIE.length + 1);
  try {
    return verifyAuthSession(decodeURIComponent(rawValue));
  } catch {
    return null;
  }
}
