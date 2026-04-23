export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { BoardStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const { boardId, submissionId } = await request.json().catch(() => ({ boardId: null, submissionId: null }));
  if (!boardId && !submissionId) {
    return NextResponse.json({ ok: false, error: "boardId or submissionId required" }, { status: 400 });
  }

  if (submissionId) {
    await prisma.speedSubmission.update({ where: { id: submissionId }, data: { status: BoardStatus.rejected } });
    return NextResponse.json({ ok: true });
  }

  await prisma.speedBoard.update({ where: { id: boardId }, data: { status: BoardStatus.rejected } });
  return NextResponse.json({ ok: true });
}
