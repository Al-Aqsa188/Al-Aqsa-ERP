import { NextRequest, NextResponse } from "next/server";
import { verifyToken, type AuthPayload } from "./auth";

export type ApiContext = { user: AuthPayload };
export type ApiHandler = (req: NextRequest, ctx: ApiContext) => Promise<NextResponse>;

/**
 * Wraps an API handler with authentication + role check + error handling.
 * @param handler - The actual API handler
 * @param allowedRoles - Optional array of roles allowed (null = any authenticated)
 */
export function withAuth(handler: ApiHandler, allowedRoles?: string[]) {
  return async (req: NextRequest) => {
    try {
      const token = req.cookies.get("auth-token")?.value;
      if (!token) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const user = await verifyToken(token);
      if (!user) {
        return NextResponse.json({ error: "Invalid or expired token" }, { status: 401 });
      }

      if (allowedRoles && !allowedRoles.includes(user.role)) {
        return NextResponse.json(
          { error: "Insufficient permissions" },
          { status: 403 }
        );
      }

      return await handler(req, { user });
    } catch (error: any) {
      console.error(`[API ${req.method} ${req.nextUrl.pathname}]`, error);
      return NextResponse.json(
        { error: error.message || "Internal server error" },
        { status: error.status || 500 }
      );
    }
  };
}

/**
 * Parse pagination params from request
 */
export function getPagination(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const page = Math.max(1, parseInt(sp.get("page") || "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(sp.get("limit") || "20", 10)));
  return { page, limit, skip: (page - 1) * limit };
}