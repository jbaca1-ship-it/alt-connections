export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { BoardStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { boardPayloadSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const payload = boardPayloadSchema.parse({ ...json, status: "submission" });

    const created = await prisma.speedSubmission.create({
      data: {
        displayName: json.displayName || payload.authorName,
        email: json.email || null,
        sourceWords: payload.sourceWords,
        groups: payload.groups,
        labels: payload.groups.map((group) => group.label),
        notes: payload.notes,
        authorName: payload.authorName,
        originalWorkAck: Boolean(json.originalWorkAck),
        status: BoardStatus.submission
      }
    });

    return NextResponse.json({ ok: true, id: created.id });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid submission payload" }, { status: 400 });
  }
}
