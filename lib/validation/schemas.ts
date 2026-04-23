import { HiddenColor } from "@prisma/client";
import { z } from "zod";

export const wordSchema = z.string().trim().min(1).max(32).transform((value) => value.toUpperCase());

export const sourceWordsSchema = z
  .array(wordSchema)
  .length(16)
  .refine((words) => new Set(words).size === words.length, "Source words must be unique.");

export const groupSchema = z.object({
  label: z.string().trim().min(1).max(80),
  words: z
    .array(wordSchema)
    .length(4)
    .refine((words) => new Set(words).size === 4, "Group words must be unique."),
  hiddenColor: z.nativeEnum(HiddenColor).optional()
});

export const boardPayloadSchema = z
  .object({
    title: z.string().trim().max(120).optional(),
    sourceWords: sourceWordsSchema,
    groups: z.array(groupSchema).length(4),
    difficulty: z.enum(["easy", "medium", "hard", "tricky"]),
    authorName: z.string().trim().min(1).max(80),
    notes: z.string().max(2000).optional(),
    status: z.enum(["draft", "submission", "approved", "scheduled", "published", "rejected", "retired"])
  })
  .refine((payload) => {
    const allGrouped = payload.groups.flatMap((group) => group.words);
    if (allGrouped.length !== 16) return false;
    if (new Set(allGrouped).size !== 16) return false;
    const source = new Set(payload.sourceWords);
    return allGrouped.every((word) => source.has(word));
  }, "Groups must use each source word exactly once.")
  .refine((payload) => {
    const withColors = payload.groups.map((group) => group.hiddenColor).filter(Boolean);
    if (withColors.length === 0) return true;
    return new Set(withColors).size === 4;
  }, "Each hidden color must be used once.");

export const scorePayloadSchema = z.object({
  playerName: z.string().trim().min(1).max(40),
  scoreTotal: z.number().int().nonnegative(),
  roundScores: z.array(z.number().int().nonnegative()).length(4),
  totalTimeRemaining: z.number().int().nonnegative(),
  playDate: z.string().datetime().optional()
});

export const schedulePayloadSchema = z.object({
  playDate: z.string().date(),
  boardIds: z.array(z.string().min(1)).length(4)
});

export const workshopPetitionSchema = z.object({
  displayName: z.string().trim().min(1).max(60),
  contactEmail: z.string().email().optional().or(z.literal("")),
  message: z.string().trim().min(10).max(1200),
  sourceWords: sourceWordsSchema
});
