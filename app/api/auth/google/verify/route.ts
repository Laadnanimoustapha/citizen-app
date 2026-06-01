import { NextResponse } from "next/server";
import crypto from "crypto";
import {
  AUTH_SESSION_COOKIE,
  AUTH_SESSION_MAX_AGE,
  createAuthSession,
} from "@/lib/authSession";
import { verifyGoogleSession } from "@/lib/googleOAuth";

export async function POST(request: Request) {
  try {
    const { code } = await request.json();
    
    // Retrieve the google verify session cookie
    const pendingSession = request.headers
      .get("cookie")
      ?.split(";")
      .map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith("google_verify_session="))
      ?.slice("google_verify_session=".length);

    if (!pendingSession) {
      return NextResponse.json(
        { success: false, error: "La session de vérification a expiré. Veuillez vous reconnecter via Google." },
        { status: 400 }
      );
    }

    let payload;
    try {
      payload = verifyGoogleSession(pendingSession);
    } catch (e) {
      return NextResponse.json(
        { success: false, error: "Session Google invalide." },
        { status: 400 }
      );
    }

    if (!payload.codeHash) {
      return NextResponse.json(
        { success: false, error: "Cette session ne contient pas de code de vérification." },
        { status: 400 }
      );
    }

    const providedCodeHash = crypto.createHash("sha256").update(String(code || "").trim()).digest("hex");

    if (providedCodeHash !== payload.codeHash) {
      return NextResponse.json(
        { success: false, error: "Code de vérification invalide." },
        { status: 400 }
      );
    }

    // Attempt to sync user with the backend database
    try {
      const backendUrl = process.env.HF_BACKEND_URL;
      if (backendUrl) {
        const registerUrl = `${backendUrl}/auth/register`;
        const randomPassword = crypto.randomUUID() + crypto.randomUUID(); 
        
        await fetch(registerUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: payload.full_name,
            email: payload.email,
            password: randomPassword,
          }),
        });
        // We ignore any errors (like 409 Conflict if they already exist)
      }
    } catch (e) {
      console.error("Failed to sync Google user to database:", e);
    }

    // Set the main auth session
    const response = NextResponse.json({
      success: true,
      email: payload.email,
      full_name: payload.full_name,
      role: payload.role,
    });

    response.cookies.set(
      AUTH_SESSION_COOKIE,
      createAuthSession({
        email: payload.email,
        full_name: payload.full_name,
        role: payload.role,
      }),
      {
        httpOnly: true,
        sameSite: "lax",
        secure: new URL(request.url).protocol === "https:",
        maxAge: AUTH_SESSION_MAX_AGE,
        path: "/",
      }
    );

    // Clear the verification session
    response.cookies.set("google_verify_session", "", {
      httpOnly: true,
      sameSite: "lax",
      secure: new URL(request.url).protocol === "https:",
      maxAge: 0,
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("Google OTP verification failed:", error);
    return NextResponse.json(
      { success: false, error: "An internal error occurred. Please try again." },
      { status: 500 }
    );
  }
}
