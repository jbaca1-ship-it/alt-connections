export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { BoardStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [draftCount, approvedCount, scheduledCount, publishedCount] = await Promise.all([
    prisma.speedBoard.count({ where: { status: BoardStatus.draft } }),
    prisma.speedBoard.count({ where: { status: BoardStatus.approved } }),
    prisma.speedBoard.count({ where: { status: BoardStatus.scheduled } }),
    prisma.speedBoard.count({ where: { status: BoardStatus.published } })
  ]);

  const daysRemaining = Math.floor((approvedCount + scheduledCount) / 4);

  return NextResponse.json({
    draftCount,
    approvedCount,
    scheduledCount,
    publishedCount,
    daysOfContentRemaining: daysRemaining
  });
}
