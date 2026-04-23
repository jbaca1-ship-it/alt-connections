export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { HiddenColor } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { boardPayloadSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const { boardId, ...rest } = json;
    if (!boardId || typeof boardId !== "string") {
      return NextResponse.json({ ok: false, error: "boardId required" }, { status: 400 });
    }

    const payload = boardPayloadSchema.parse(rest);

    await prisma.speedGroup.deleteMany({ where: { boardId } });

    const board = await prisma.speedBoard.update({
      where: { id: boardId },
      data: {
        title: payload.title,
        sourceWords: payload.sourceWords,
        difficulty: payload.difficulty,
        status: payload.status,
        authorName: payload.authorName,
        notes: payload.notes,
        groups: {
          create: payload.groups.map((group, index) => ({
            groupIndex: index,
            label: group.label,
            words: group.words,
            hiddenColor: (group.hiddenColor ?? ["yellow", "green", "blue", "purple"][index]) as HiddenColor
          }))
        }
      }
    });

    return NextResponse.json({ ok: true, id: board.id });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid update payload" }, { status: 400 });
  }
}
