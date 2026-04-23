export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { scorePayloadSchema } from "@/lib/validation/schemas";
import { toStartOfDay } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const payload = scorePayloadSchema.parse(json);
    const playDate = payload.playDate ? toStartOfDay(new Date(payload.playDate)) : toStartOfDay(new Date());

    const created = await prisma.userScore.create({
      data: {
        playerName: payload.playerName,
        scoreTotal: payload.scoreTotal,
        round1Score: payload.roundScores[0],
        round2Score: payload.roundScores[1],
        round3Score: payload.roundScores[2],
        round4Score: payload.roundScores[3],
        totalTimeRemaining: payload.totalTimeRemaining,
        playDate
      }
    });

    return NextResponse.json({ ok: true, id: created.id });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid score payload" }, { status: 400 });
  }
}
