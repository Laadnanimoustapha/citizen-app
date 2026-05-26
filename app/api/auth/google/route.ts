import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  getGoogleClientId,
  getGoogleClientSecret,
  getGoogleRedirectUri,
} from "@/lib/googleOAuth";

export const runtime = "nodejs";

const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";

export async function GET(request: NextRequest) {
  const clientId = getGoogleClientId();
  const clientSecret = getGoogleClientSecret();
  const requestUrl = new URL(request.url);
  const mode = requestUrl.searchParams.get("mode") === "admin" ? "admin" : "citizen";
  const origin = requestUrl.origin;
  const redirectUri = getGoogleRedirectUri(origin);

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(`${origin}/login?google_error=config`);
  }

  const state = crypto.randomBytes(24).toString("hex");
  const authUrl = new URL(GOOGLE_AUTH_URL);

  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid email profile");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("prompt", "select_account");

  const response = NextResponse.redirect(authUrl);
  const secure = requestUrl.protocol === "https:";

  response.cookies.set("google_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    maxAge: 600,
    path: "/api/auth/google",
  });

  response.cookies.set("google_oauth_mode", mode, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    maxAge: 600,
    path: "/api/auth/google",
  });

  return response;
}
