export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { BoardStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") as BoardStatus | null;

  const boards = await prisma.speedBoard.findMany({
    where: status ? { status } : undefined,
    include: { groups: { orderBy: { groupIndex: "asc" } } },
    orderBy: { updatedAt: "desc" },
    take: 200
  });

  return NextResponse.json({ boards });
}
