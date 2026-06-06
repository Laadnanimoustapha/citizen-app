import { NextRequest, NextResponse } from "next/server";
import {
  createGoogleSession,
  getGoogleClientId,
  getGoogleClientSecret,
  getGoogleRedirectUri,
  getGoogleRole,
} from "@/lib/googleOAuth";
import { createAuthSession, AUTH_SESSION_COOKIE, AUTH_SESSION_MAX_AGE } from "@/lib/authSession";

export const runtime = "nodejs";

interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}

interface GoogleUserInfo {
  email?: string;
  email_verified?: boolean;
  name?: string;
}

function redirectToLogin(origin: string, error: string) {
  const response = NextResponse.redirect(`${origin}/login?google_error=${error}`);
  clearOAuthCookies(response);
  return response;
}

function clearOAuthCookies(response: NextResponse) {
  response.cookies.set("google_oauth_state", "", {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 0,
    path: "/api/auth/google",
  });

  response.cookies.set("google_oauth_mode", "", {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 0,
    path: "/api/auth/google",
  });
}

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const origin = requestUrl.origin;
  const code = requestUrl.searchParams.get("code");
  const state = requestUrl.searchParams.get("state");
  const savedState = request.cookies.get("google_oauth_state")?.value;
  const requestedMode = request.cookies.get("google_oauth_mode")?.value === "admin" ? "admin" : "citizen";

  if (requestUrl.searchParams.get("error")) {
    return redirectToLogin(origin, "denied");
  }

  if (!code || !state || !savedState || state !== savedState) {
    return redirectToLogin(origin, "state");
  }

  const clientId = getGoogleClientId();
  const clientSecret = getGoogleClientSecret();

  if (!clientId || !clientSecret) {
    return redirectToLogin(origin, "config");
  }

  try {
    const redirectUri = getGoogleRedirectUri(origin);
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenResult = (await tokenResponse.json()) as GoogleTokenResponse;

    if (!tokenResponse.ok || !tokenResult.access_token) {
      return redirectToLogin(origin, "token");
    }

    const userResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: {
        Authorization: `Bearer ${tokenResult.access_token}`,
      },
    });

    const userInfo = (await userResponse.json()) as GoogleUserInfo;

    if (!userResponse.ok || !userInfo.email || userInfo.email_verified === false) {
      return redirectToLogin(origin, "profile");
    }

    const role = getGoogleRole(userInfo.email);

    if (requestedMode === "admin" && role !== "admin") {
      return redirectToLogin(origin, "admin");
    }

    // OTP flow bypassed for Google Login
    const fullName = userInfo.name || userInfo.email;
    const backendUrl = process.env.HF_BACKEND_URL;
    const adminSecret = process.env.ADMIN_API_SECRET || process.env.HF_ADMIN_TOKEN;
    
    const backendResponse = await fetch(`${backendUrl}/auth/google/bypass`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        ...(adminSecret ? { "X-Admin-Token": adminSecret } : {})
      },
      body: JSON.stringify({
        fullName,
        email: userInfo.email,
        role: requestedMode === "admin" ? "admin" : "citizen",
      }),
    });

    if (!backendResponse.ok) {
      return redirectToLogin(origin, "server");
    }

    const response = NextResponse.redirect(`${origin}/login?google=complete`);
    
    const sessionValue = createAuthSession({
      email: userInfo.email,
      full_name: fullName,
      role,
    });

    clearOAuthCookies(response);
    response.cookies.set(AUTH_SESSION_COOKIE, sessionValue, {
      httpOnly: true,
      sameSite: "lax",
      secure: requestUrl.protocol === "https:",
      maxAge: AUTH_SESSION_MAX_AGE,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Google OAuth callback failed:", error);
    return redirectToLogin(origin, "server");
  }
}


