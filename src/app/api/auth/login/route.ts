import { NextRequest, NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  AUTH_SESSION_MAX_AGE,
  AuthConfigurationError,
  createSessionToken,
} from "@/lib/auth";

const ADMIN_EMAIL = "admin@test.com";
const ADMIN_PASSWORD = "admin123";

function isCredentials(
  value: unknown,
): value is { email: string; password: string } {
  if (typeof value !== "object" || value === null) return false;
  return (
    "email" in value &&
    "password" in value &&
    typeof value.email === "string" &&
    typeof value.password === "string"
  );
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
    }
    throw error;
  }

  if (
    !isCredentials(body) ||
    body.email !== ADMIN_EMAIL ||
    body.password !== ADMIN_PASSWORD
  ) {
    return NextResponse.json(
      { error: "The email or password is incorrect." },
      { status: 401 },
    );
  }

  let token: string;
  try {
    token = await createSessionToken(ADMIN_EMAIL);
  } catch (error) {
    if (!(error instanceof AuthConfigurationError)) throw error;

    console.error(error.message);
    return NextResponse.json(
      { error: "Login is temporarily unavailable because AUTH_SECRET must be at least 32 characters." },
      { status: 503 },
    );
  }

  const response = NextResponse.json({ email: ADMIN_EMAIL });
  response.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: AUTH_SESSION_MAX_AGE,
  });
  return response;
}
