export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { BoardStatus, HiddenColor } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type SubmissionGroup = {
  label: string;
  words: string[];
  hiddenColor?: HiddenColor;
};

export async function POST(request: Request) {
  const { boardId, submissionId } = await request.json().catch(() => ({ boardId: null, submissionId: null }));
  if (!boardId && !submissionId) {
    return NextResponse.json({ ok: false, error: "boardId or submissionId required" }, { status: 400 });
  }

  if (submissionId) {
    const submission = await prisma.speedSubmission.findUnique({ where: { id: submissionId } });
    if (!submission) {
      return NextResponse.json({ ok: false, error: "submission not found" }, { status: 404 });
    }

    const groups = (Array.isArray(submission.groups) ? submission.groups : []) as SubmissionGroup[];
    const sourceWords = Array.isArray(submission.sourceWords) ? submission.sourceWords : [];

    await prisma.speedBoard.create({
      data: {
        title: `Approved from submission ${submission.id.slice(0, 6)}`,
        sourceWords,
        difficulty: "medium",
        status: BoardStatus.approved,
        authorName: submission.authorName,
        notes: submission.notes,
        groups: {
          create: groups.map((group, index) => ({
            groupIndex: index,
            label: group.label,
            words: group.words,
            hiddenColor: group.hiddenColor ?? (["yellow", "green", "blue", "purple"][index] as HiddenColor)
          }))
        }
      }
    });

    await prisma.speedSubmission.update({
      where: { id: submissionId },
      data: { status: BoardStatus.approved }
    });

    return NextResponse.json({ ok: true });
  }

  await prisma.speedBoard.update({ where: { id: boardId }, data: { status: BoardStatus.approved } });
  return NextResponse.json({ ok: true });
}
