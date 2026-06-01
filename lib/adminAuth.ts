/**
 * Shared helper for verifying that a Next.js API route request
 * was initiated by the trusted server layer, not a direct external call.
 *
 * The ADMIN_API_SECRET must be set in Vercel environment variables.
 * The same secret must be configured in the Python backend as HF_ADMIN_TOKEN.
 */

function getAdminSecret(): string {
  const secret = process.env.ADMIN_API_SECRET;
  if (!secret) {
    throw new Error(
      "ADMIN_API_SECRET is not set. Add it to your Vercel environment variables."
    );
  }
  return secret;
}

/**
 * Checks the X-Admin-Token header against the configured ADMIN_API_SECRET.
 * Returns true if the request is authorized, false otherwise.
 */
export function isAuthorizedAdminRequest(request: Request): boolean {
  try {
    const token = request.headers.get("x-admin-token");
    const secret = getAdminSecret();
    return typeof token === "string" && token === secret;
  } catch {
    return false;
  }
}

/**
 * Returns headers to attach when calling the FastAPI backend
 * from Next.js admin routes. Includes the shared admin secret.
 */
export function getAdminBackendHeaders(): HeadersInit {
  return {
    "Content-Type": "application/json",
    "X-Admin-Token": process.env.ADMIN_API_SECRET ?? "",
  };
}
