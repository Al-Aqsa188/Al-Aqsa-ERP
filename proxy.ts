import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("auth-token")?.value;

  const isAuthPage = pathname === "/login";
  const isRootPage = pathname === "/";
  const isProtected = pathname.startsWith("/super-admin");

  let isAuthenticated = false;
  if (token) {
    const payload = await verifyToken(token);
    isAuthenticated = !!payload;
  }

  if (isAuthPage && isAuthenticated) {
    return NextResponse.redirect(new URL("/super-admin", request.url));
  }

  if (isRootPage) {
    return NextResponse.redirect(
      new URL(isAuthenticated ? "/super-admin" : "/login", request.url)
    );
  }

  if (isProtected && !isAuthenticated) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/super-admin/:path*", "/login", "/"],
};