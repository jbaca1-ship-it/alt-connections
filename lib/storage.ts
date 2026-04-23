import { DRAFT_STORAGE_KEY, EMPTY_GROUPS } from "@/lib/board";
import { BoardDraft } from "@/lib/types";

function safeParseDrafts(value: string | null): BoardDraft[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getDrafts(): BoardDraft[] {
  if (typeof window === "undefined") return [];
  const parsed = safeParseDrafts(window.localStorage.getItem(DRAFT_STORAGE_KEY));
  return parsed.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
}

export function getDraftById(id: string): BoardDraft | null {
  const drafts = getDrafts();
  return drafts.find((draft) => draft.id === id) ?? null;
}

export function writeDrafts(drafts: BoardDraft[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(drafts));
}

export function upsertDraft(draft: BoardDraft): BoardDraft {
  const drafts = getDrafts();
  const nextDrafts = [draft, ...drafts.filter((item) => item.id !== draft.id)];
  writeDrafts(nextDrafts);
  return draft;
}

export function createDraft(sourceWords: string[]): BoardDraft {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
    sourceWords,
    labels: ["", "", "", ""],
    groups: EMPTY_GROUPS.map((group) => ({ ...group, words: [] })),
    notes: ""
  };
}

export function duplicateDraft(source: BoardDraft): BoardDraft {
  const now = new Date().toISOString();
  return {
    ...source,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
    labels: Array.isArray(source.labels) && source.labels.length === 4 ? [...source.labels] : ["", "", "", ""],
    groups: source.groups.map((group) => ({
      label: group.label,
      words: [...group.words]
    }))
  };
}

export function deleteDraft(id: string): void {
  const drafts = getDrafts();
  writeDrafts(drafts.filter((draft) => draft.id !== id));
}
