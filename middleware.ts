import { NextRequest, NextResponse } from "next/server";

/**
 * Verifies the ecitizen_session cookie using Web Crypto API (Edge-compatible).
 * Mirrors the logic in lib/authSession.ts but uses SubtleCrypto instead of Node crypto.
 */
async function verifySessionEdge(
  tokenValue: string,
  secret: string
): Promise<{ role: string; email: string } | null> {
  try {
    const [body, signature] = tokenValue.split(".");
    if (!body || !signature) return null;

    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );

    // Decode base64url signature
    const normalizedSig = signature.replace(/-/g, "+").replace(/_/g, "/");
    const padding =
      normalizedSig.length % 4 === 0
        ? ""
        : "=".repeat(4 - (normalizedSig.length % 4));
    const sigBytes = Uint8Array.from(
      atob(normalizedSig + padding),
      (c) => c.charCodeAt(0)
    );

    const isValid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes,
      new TextEncoder().encode(body)
    );

    if (!isValid) return null;

    // Decode base64url body
    const normalizedBody = body.replace(/-/g, "+").replace(/_/g, "/");
    const bodyPadding =
      normalizedBody.length % 4 === 0
        ? ""
        : "=".repeat(4 - (normalizedBody.length % 4));
    const payload = JSON.parse(atob(normalizedBody + bodyPadding));

    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return { role: payload.role, email: payload.email };
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect all /admin/* page routes
  if (pathname.startsWith("/admin")) {
    const sessionCookie = request.cookies.get("ecitizen_session")?.value;

    if (!sessionCookie) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    const secret =
      process.env.AUTH_SESSION_SECRET ||
      process.env.NEXTAUTH_SECRET ||
      process.env.AUTH_SECRET;

    if (!secret) {
      // No secret configured — deny access rather than fail open
      return NextResponse.redirect(new URL("/login", request.url));
    }

    const session = await verifySessionEdge(sessionCookie, secret);

    if (!session || session.role !== "admin") {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  // Match /admin and all sub-paths, but not API routes or static files
  matcher: ["/admin/:path*"],
};
