export const dynamic = "force-dynamic";

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isAdminSessionCookie } from "@/lib/admin-auth";
import { ADMIN_COOKIE_NAME } from "@/lib/admin-constants";

export async function GET() {
  const cookie = cookies().get(ADMIN_COOKIE_NAME)?.value;
  return NextResponse.json({ authenticated: isAdminSessionCookie(cookie) });
}
