export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { workshopPetitionSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const payload = workshopPetitionSchema.parse(json);

    const petition = await prisma.workshopPetition.create({
      data: {
        displayName: payload.displayName,
        contactEmail: payload.contactEmail || null,
        message: payload.message,
        sourceWords: payload.sourceWords
      }
    });

    return NextResponse.json({ ok: true, id: petition.id });
  } catch (error) {
    return NextResponse.json({ ok: false, error: "Invalid petition payload" }, { status: 400 });
  }
}
