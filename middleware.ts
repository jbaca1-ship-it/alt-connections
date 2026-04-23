import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_COOKIE_NAME } from "@/lib/admin-constants";

const ADMIN_API_PATHS = new Set([
  "/api/speed-rounds/create-board",
  "/api/speed-rounds/update-board",
  "/api/speed-rounds/approve-board",
  "/api/speed-rounds/reject-board",
  "/api/speed-rounds/schedule-set",
  "/api/speed-rounds/backlog",
  "/api/speed-rounds/boards",
  "/api/speed-rounds/submissions",
  "/api/speed-rounds/duplicate-from-submission"
]);

function needsAdmin(pathname: string): boolean {
  if (pathname.startsWith("/admin/") && pathname !== "/admin/login") return true;
  if (pathname.startsWith("/workshop/admin/")) return true;
  if (pathname === "/workshop/drafts") return true;
  if (ADMIN_API_PATHS.has(pathname)) return true;
  return false;
}

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (!needsAdmin(pathname)) return NextResponse.next();

  const requiredToken = process.env.ADMIN_SESSION_TOKEN;
  const cookieValue = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const isValid = Boolean(requiredToken && cookieValue && cookieValue === requiredToken);
  if (isValid) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const loginUrl = new URL("/admin/login", request.url);
  loginUrl.searchParams.set("next", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/admin/:path*", "/workshop/admin/:path*", "/workshop/drafts", "/api/speed-rounds/:path*"]
};
