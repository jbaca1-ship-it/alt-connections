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
  const { submissionId } = await request.json().catch(() => ({ submissionId: null }));
  if (!submissionId) {
    return NextResponse.json({ ok: false, error: "submissionId required" }, { status: 400 });
  }

  const submission = await prisma.speedSubmission.findUnique({ where: { id: submissionId } });
  if (!submission) {
    return NextResponse.json({ ok: false, error: "submission not found" }, { status: 404 });
  }

  const groups = (Array.isArray(submission.groups) ? submission.groups : []) as SubmissionGroup[];
  const sourceWords = Array.isArray(submission.sourceWords) ? submission.sourceWords : [];

  const created = await prisma.speedBoard.create({
    data: {
      title: `Draft from submission ${submission.id.slice(0, 6)}`,
      sourceWords,
      difficulty: "medium",
      status: BoardStatus.draft,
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

  return NextResponse.json({ ok: true, id: created.id });
}
