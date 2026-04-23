import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME } from "@/lib/admin-constants";


function safeCompare(a: string, b: string): boolean {
  const aBuffer = Buffer.from(a);
  const bBuffer = Buffer.from(b);
  if (aBuffer.length !== bBuffer.length) return false;
  return timingSafeEqual(aBuffer, bBuffer);
}

export function isAdminPasswordValid(password: string): boolean {
  const expected = process.env.ADMIN_LOGIN_PASSWORD;
  if (!expected) return false;
  return safeCompare(password, expected);
}

export function getAdminSessionToken(): string | null {
  const token = process.env.ADMIN_SESSION_TOKEN;
  if (!token || token.length < 24) return null;
  return token;
}

export function isAdminSessionCookie(value?: string | null): boolean {
  const token = getAdminSessionToken();
  if (!token || !value) return false;
  return safeCompare(value, token);
}

export function unauthorizedJson() {
  return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
}
