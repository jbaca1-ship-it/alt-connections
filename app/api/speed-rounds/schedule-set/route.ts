export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { BoardStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { schedulePayloadSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const payload = schedulePayloadSchema.parse(json);
    const date = new Date(payload.playDate);
    date.setHours(0, 0, 0, 0);

    const set = await prisma.dailySet.upsert({
      where: { playDate: date },
      update: {},
      create: { playDate: date }
    });

    await prisma.dailySetBoard.deleteMany({ where: { dailySetId: set.id } });

    for (let roundIndex = 0; roundIndex < payload.boardIds.length; roundIndex += 1) {
      await prisma.dailySetBoard.create({
        data: {
          dailySetId: set.id,
          boardId: payload.boardIds[roundIndex],
          roundIndex
        }
      });

      await prisma.speedBoard.update({
        where: { id: payload.boardIds[roundIndex] },
        data: { status: BoardStatus.scheduled }
      });
    }

    return NextResponse.json({ ok: true, id: set.id });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid schedule payload" }, { status: 400 });
  }
}
