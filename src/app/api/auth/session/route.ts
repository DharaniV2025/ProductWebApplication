import { NextRequest, NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  AuthConfigurationError,
  verifySessionToken,
} from "@/lib/auth";
import type { AuthSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  let session: AuthSession | null;
  try {
    session = await verifySessionToken(
      request.cookies.get(AUTH_COOKIE_NAME)?.value,
    );
  } catch (error) {
    if (!(error instanceof AuthConfigurationError)) throw error;

    console.error(error.message);
    return NextResponse.json(
      { error: "Authentication is temporarily unavailable because AUTH_SECRET must be at least 32 characters." },
      { status: 503 },
    );
  }

  return NextResponse.json(
    session
      ? { authenticated: true, email: session.email }
      : { authenticated: false, email: null },
  );
}
