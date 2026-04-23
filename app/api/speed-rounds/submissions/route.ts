export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const submissions = await prisma.speedSubmission.findMany({
    where: { status: "submission" },
    orderBy: { createdAt: "desc" },
    take: 100
  });

  return NextResponse.json({ submissions });
}
