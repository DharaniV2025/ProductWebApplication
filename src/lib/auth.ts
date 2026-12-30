import { errors, jwtVerify, SignJWT } from "jose";

export const AUTH_COOKIE_NAME = "product-web-session";
export const AUTH_SESSION_MAX_AGE = 60 * 60 * 8;

const DEMO_SESSION_SECRET = new TextEncoder().encode(
  "public-assessment-demo-session-signing-key-not-for-production",
);

export interface AuthSession {
  email: string;
}

export class AuthConfigurationError extends Error {
  constructor() {
    super("Authentication is not configured. Set AUTH_SECRET to a secret of at least 32 characters.");
    this.name = "AuthConfigurationError";
  }
}

function getAuthSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret) return DEMO_SESSION_SECRET;

  const encodedSecret = new TextEncoder().encode(secret);
  if (encodedSecret.byteLength < 32) {
    throw new AuthConfigurationError();
  }

  return encodedSecret;
}

export function createSessionToken(email: string): Promise<string> {
  return new SignJWT({ email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${AUTH_SESSION_MAX_AGE}s`)
    .sign(getAuthSecret());
}

export async function verifySessionToken(
  token: string | undefined,
): Promise<AuthSession | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getAuthSecret(), {
      algorithms: ["HS256"],
    });

    return typeof payload.email === "string"
      ? { email: payload.email }
      : null;
  } catch (error) {
    if (error instanceof errors.JOSEError) return null;
    throw error;
  }
}
