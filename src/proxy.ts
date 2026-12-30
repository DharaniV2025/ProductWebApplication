import { NextRequest, NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  AuthConfigurationError,
  verifySessionToken,
} from "@/lib/auth";
import type { AuthSession } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  let session: AuthSession | null;
  try {
    session = await verifySessionToken(
      request.cookies.get(AUTH_COOKIE_NAME)?.value,
    );
  } catch (error) {
    if (!(error instanceof AuthConfigurationError)) throw error;

    console.error(error.message);
    if (request.nextUrl.pathname === "/login") return NextResponse.next();
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const isLoginPage = request.nextUrl.pathname === "/login";
  const isProductPage =
    request.nextUrl.pathname === "/products" ||
    request.nextUrl.pathname.startsWith("/products/");

  if (isProductPage && !session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (isLoginPage && session) {
    return NextResponse.redirect(new URL("/products", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/login", "/products/:path*"],
};
