import { BoardDraft, BoardGroup, BoardValidation } from "@/lib/types";

export const DRAFT_STORAGE_KEY = "alt-connections-drafts:v2";

export const EMPTY_GROUPS: BoardGroup[] = Array.from({ length: 4 }, () => ({
  label: "",
  words: []
}));

export function parseInputWords(raw: string): string[] {
  return raw
    .split(/[\n,]/g)
    .map((word) => word.trim())
    .filter(Boolean)
    .map((word) => word.toUpperCase());
}

export function normalizeWords(words: string[]): string[] {
  return words.map((word) => word.trim().toUpperCase()).filter(Boolean);
}

export function uniqueWords(words: string[]): string[] {
  return Array.from(new Set(words));
}

export function validateBoard(sourceWords: string[], groups: BoardGroup[]): BoardValidation {
  const errors: string[] = [];
  const normalizedSource = normalizeWords(sourceWords);
  const sourceSet = new Set(normalizedSource);

  if (normalizedSource.length !== 16) {
    errors.push("Source must contain exactly 16 words.");
  }

  if (sourceSet.size !== normalizedSource.length) {
    errors.push("Source words cannot contain duplicates.");
  }

  const seenGroupedWords = new Set<string>();

  for (let i = 0; i < groups.length; i += 1) {
    const group = groups[i];
    if (group.words.length > 4) {
      errors.push(`Group ${i + 1} has more than 4 words.`);
    }

    for (const word of group.words) {
      const upperWord = word.toUpperCase();
      if (!sourceSet.has(upperWord)) {
        errors.push(`Group ${i + 1} contains a word not in source words: ${upperWord}.`);
      }

      if (seenGroupedWords.has(upperWord)) {
        errors.push(`Word appears in multiple groups: ${upperWord}.`);
      }
      seenGroupedWords.add(upperWord);
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

export function groupedWords(groups: BoardGroup[]): Set<string> {
  const words = new Set<string>();
  for (const group of groups) {
    for (const word of group.words) {
      words.add(word.toUpperCase());
    }
  }
  return words;
}

export function buildPlainTextExport(draft: Pick<BoardDraft, "sourceWords" | "groups">): string {
  const lines: string[] = [];
  lines.push("Source words:");
  lines.push(draft.sourceWords.join(", "));
  lines.push("");
  lines.push("Board version:");
  lines.push("");

  draft.groups.forEach((group, index) => {
    lines.push(`Group ${index + 1}: ${group.label || "(No label)"}`);
    lines.push(group.words.join(", "));
    lines.push("");
  });

  return lines.join("\n");
}
