export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toStartOfDay } from "@/lib/utils";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dateParam = searchParams.get("date");
  const day = dateParam ? toStartOfDay(new Date(dateParam)) : toStartOfDay(new Date());

  const scores = await prisma.userScore.findMany({
    where: { playDate: day },
    orderBy: [{ scoreTotal: "desc" }, { totalTimeRemaining: "desc" }, { completionTs: "asc" }],
    take: 100
  });

  return NextResponse.json({ playDate: day.toISOString(), entries: scores });
}
