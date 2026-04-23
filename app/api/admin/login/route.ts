export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getAdminSessionToken, isAdminPasswordValid } from "@/lib/admin-auth";
import { ADMIN_COOKIE_NAME } from "@/lib/admin-constants";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const password = body?.password;
  if (typeof password !== "string") {
    return NextResponse.json({ ok: false, error: "Password required" }, { status: 400 });
  }

  const token = getAdminSessionToken();
  if (!token) {
    return NextResponse.json({ ok: false, error: "ADMIN_SESSION_TOKEN is not configured" }, { status: 500 });
  }

  if (!isAdminPasswordValid(password)) {
    return NextResponse.json({ ok: false, error: "Invalid password" }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
  return response;
}
