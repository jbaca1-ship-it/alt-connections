"use client";

import Link from "next/link";
import { DragEvent, useMemo, useState } from "react";
import { buildPlainTextExport, groupedWords, normalizeWords, validateBoard } from "@/lib/board";
import { BoardDraft, BoardGroup } from "@/lib/types";
import { createDraft, duplicateDraft, getDraftById, upsertDraft } from "@/lib/storage";

type DragPayload = {
  word: string;
  from: "bank" | "group";
  groupIndex?: number;
};

type BoardEditorProps = {
  initialWords: string[];
  initialDraftId?: string | null;
};

function blankGroups(): BoardGroup[] {
  return Array.from({ length: 4 }, () => ({ label: "", words: [] }));
}

function downloadTextFile(filename: string, contents: string, type = "text/plain") {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function BoardEditor({ initialWords, initialDraftId }: BoardEditorProps) {
  const normalizedInputWords = useMemo(() => normalizeWords(initialWords), [initialWords]);

  const seedDraft = useMemo(() => {
    if (initialDraftId) {
      const existing = getDraftById(initialDraftId);
      if (existing) return existing;
    }

    const fallback = createDraft(normalizedInputWords);
    return {
      ...fallback,
      sourceWords: normalizedInputWords
    };
  }, [initialDraftId, normalizedInputWords]);

  const [draftId, setDraftId] = useState<string | null>(initialDraftId ?? null);
  const [createdAt, setCreatedAt] = useState(seedDraft.createdAt);
  const [sourceWords] = useState(seedDraft.sourceWords);
  const [groups, setGroups] = useState<BoardGroup[]>(
    seedDraft.groups.length === 4
      ? seedDraft.groups.map((group, index) => ({
          label: group.label || seedDraft.labels?.[index] || "",
          words: [...group.words]
        }))
      : blankGroups()
  );
  const [notes, setNotes] = useState(seedDraft.notes ?? "");
  const [saveMessage, setSaveMessage] = useState<string>("");

  const grouped = useMemo(() => groupedWords(groups), [groups]);
  const bankWords = useMemo(
    () => sourceWords.filter((word) => !grouped.has(word.toUpperCase())),
    [grouped, sourceWords]
  );

  const validation = useMemo(() => validateBoard(sourceWords, groups), [groups, sourceWords]);

  const onDragStart = (payload: DragPayload) => (event: DragEvent<HTMLDivElement>) => {
    event.dataTransfer.setData("application/json", JSON.stringify(payload));
    event.dataTransfer.effectAllowed = "move";
  };

  const readPayload = (event: DragEvent): DragPayload | null => {
    try {
      const raw = event.dataTransfer.getData("application/json");
      const payload = JSON.parse(raw) as DragPayload;
      if (!payload.word) return null;
      return payload;
    } catch {
      return null;
    }
  };

  const moveToGroup = (targetGroupIndex: number, payload: DragPayload) => {
    setGroups((prevGroups) => {
      if (payload.from === "group" && payload.groupIndex === targetGroupIndex) {
        return prevGroups;
      }

      const next = prevGroups.map((group) => ({ ...group, words: [...group.words] }));

      for (let i = 0; i < next.length; i += 1) {
        next[i].words = next[i].words.filter((word) => word !== payload.word);
      }

      if (next[targetGroupIndex].words.length >= 4) {
        return prevGroups;
      }

      if (!next[targetGroupIndex].words.includes(payload.word)) {
        next[targetGroupIndex].words.push(payload.word);
      }

      return next;
    });
  };

  const moveToBank = (payload: DragPayload) => {
    if (payload.from !== "group" || payload.groupIndex === undefined) return;
    const sourceGroupIndex = payload.groupIndex;

    setGroups((prevGroups) => {
      const next = prevGroups.map((group) => ({ ...group, words: [...group.words] }));
      next[sourceGroupIndex].words = next[sourceGroupIndex].words.filter((word) => word !== payload.word);
      return next;
    });
  };

  const updateGroupLabel = (index: number, label: string) => {
    setGroups((prevGroups) => {
      const next = prevGroups.map((group) => ({ ...group, words: [...group.words] }));
      next[index].label = label;
      return next;
    });
  };

  const saveCurrentDraft = () => {
    const now = new Date().toISOString();
    const id = draftId ?? crypto.randomUUID();

    const nextDraft: BoardDraft = {
      id,
      createdAt,
      updatedAt: now,
      sourceWords,
      labels: groups.map((group) => group.label),
      groups,
      notes
    };

    upsertDraft(nextDraft);
    setDraftId(id);
    setSaveMessage("Draft saved locally.");
  };

  const duplicateCurrentDraft = () => {
    const base: BoardDraft = {
      id: draftId ?? crypto.randomUUID(),
      createdAt,
      updatedAt: new Date().toISOString(),
      sourceWords,
      labels: groups.map((group) => group.label),
      groups,
      notes
    };

    const duplicated = duplicateDraft(base);
    upsertDraft(duplicated);
    setDraftId(duplicated.id);
    setCreatedAt(duplicated.createdAt);
    setGroups(duplicated.groups);
    setNotes(duplicated.notes ?? "");
    setSaveMessage("Draft duplicated as a new local version.");
  };

  const resetBoard = () => {
    setGroups(blankGroups());
    setNotes("");
    setSaveMessage("Board reset.");
  };

  const clearLabels = () => {
    setGroups((prevGroups) => prevGroups.map((group) => ({ ...group, label: "", words: [...group.words] })));
    setSaveMessage("All group labels cleared.");
  };

  const exportAsJson = () => {
    const payload = {
      sourceWords,
      groups,
      notes,
      exportedAt: new Date().toISOString()
    };
    downloadTextFile(`alt-connections-${Date.now()}.json`, JSON.stringify(payload, null, 2), "application/json");
  };

  const exportAsText = () => {
    const text = buildPlainTextExport({ sourceWords, groups });
    downloadTextFile(`alt-connections-${Date.now()}.txt`, text, "text/plain");
  };

  const invalidReason =
    sourceWords.length !== 16
      ? `Editor requires exactly 16 source words. Found ${sourceWords.length}.`
      : new Set(sourceWords).size !== sourceWords.length
        ? "Editor requires 16 unique source words."
        : null;

  if (invalidReason) {
    return (
      <main className="space-y-4">
        <h1 className="text-xl font-bold sm:text-2xl">Alt Connections Editor</h1>
        <p className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          {invalidReason}
        </p>
        <Link href="/workshop" className="text-sm underline">
          Return home and paste 16 words
        </Link>
      </main>
    );
  }

  return (
    <main className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold sm:text-2xl">Alt Connections Editor</h1>
          <p className="mt-1 text-sm text-violet-600 dark:text-violet-300">
            Structural validation only. This editor does not score or judge category quality.
          </p>
        </div>
        <nav className="grid w-full grid-cols-2 gap-2 text-sm sm:flex sm:w-auto sm:items-center">
          <Link href="/workshop" className="rounded border border-violet-300 px-3 py-2 text-center dark:border-violet-800">
            Workshop
          </Link>
          <Link href="/workshop/drafts" className="rounded border border-violet-300 px-3 py-2 text-center dark:border-violet-800">
            Saved Drafts
          </Link>
        </nav>
      </header>

      <section className="rounded-xl border border-violet-200 bg-white p-4 dark:border-violet-800 dark:bg-violet-950/70">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-violet-500">Word Bank</h2>
        <p className="mt-1 text-xs text-violet-500">Drag words into groups or back here to ungroup.</p>
        <div
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            const payload = readPayload(event);
            if (!payload) return;
            moveToBank(payload);
          }}
          className="mt-3 grid min-h-24 grid-cols-2 gap-2 rounded-lg border border-dashed border-violet-300 p-3 sm:grid-cols-4 dark:border-violet-800"
        >
          {bankWords.map((word) => (
            <div key={word} draggable onDragStart={onDragStart({ word, from: "bank" })} className="tile text-center">
              {word}
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {groups.map((group, groupIndex) => (
          <div key={`group-${groupIndex}`} className="rounded-xl border border-violet-200 bg-white p-4 dark:border-violet-800 dark:bg-violet-950/70">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-violet-500">Group {groupIndex + 1}</label>
              <span className="text-xs text-violet-500">{group.words.length}/4</span>
            </div>
            <input
              value={group.label}
              onChange={(event) => updateGroupLabel(groupIndex, event.target.value)}
              placeholder="Category label"
              className="mt-2 w-full rounded-md border border-violet-300 bg-white px-3 py-2 text-sm outline-none focus:border-violet-500 dark:border-violet-800 dark:bg-violet-950"
            />

            <div
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                const payload = readPayload(event);
                if (!payload) return;
                moveToGroup(groupIndex, payload);
              }}
              className="mt-3 grid min-h-24 grid-cols-2 gap-2 rounded-lg border border-dashed border-violet-300 p-3 dark:border-violet-800"
            >
              {group.words.map((word) => (
                <div
                  key={`${groupIndex}-${word}`}
                  draggable
                  onDragStart={onDragStart({ word, from: "group", groupIndex })}
                  className="tile text-center"
                >
                  {word}
                </div>
              ))}
              {Array.from({ length: Math.max(0, 4 - group.words.length) }).map((_, index) => (
                <div
                  key={`placeholder-${groupIndex}-${index}`}
                  className="rounded-md border border-dashed border-violet-300 p-3 text-center text-xs text-violet-400 dark:border-violet-800"
                >
                  Empty slot
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="rounded-xl border border-violet-200 bg-white p-4 dark:border-violet-800 dark:bg-violet-950/70">
        <label className="text-sm font-semibold">Notes</label>
        <textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Optional notes for this board version"
          className="mt-2 h-28 w-full rounded-md border border-violet-300 bg-white p-3 text-sm outline-none focus:border-violet-500 dark:border-violet-800 dark:bg-violet-950"
        />
      </section>

      <section className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap">
        <button onClick={saveCurrentDraft} className="rounded bg-violet-800 px-4 py-2 text-sm text-white dark:bg-violet-800 dark:text-violet-100">
          Save Draft
        </button>
        <button onClick={duplicateCurrentDraft} className="rounded border border-violet-300 px-4 py-2 text-sm dark:border-violet-800">
          Duplicate Draft
        </button>
        <button onClick={resetBoard} className="rounded border border-violet-300 px-4 py-2 text-sm dark:border-violet-800">
          Reset Board
        </button>
        <button onClick={clearLabels} className="rounded border border-violet-300 px-4 py-2 text-sm dark:border-violet-800">
          Clear All Labels
        </button>
        <button onClick={exportAsJson} className="rounded border border-violet-300 px-4 py-2 text-sm dark:border-violet-800">
          Export JSON
        </button>
        <button onClick={exportAsText} className="rounded border border-violet-300 px-4 py-2 text-sm dark:border-violet-800">
          Export Plain Text
        </button>
      </section>

      <section className="rounded-xl border border-violet-200 bg-white p-4 dark:border-violet-800 dark:bg-violet-950/70">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-violet-500">Validation</h2>
        {validation.isValid ? (
          <p className="mt-2 text-sm text-emerald-700 dark:text-emerald-400">Structure is valid.</p>
        ) : (
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-red-700 dark:text-red-400">
            {validation.errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        )}
        {saveMessage && <p className="mt-3 text-sm text-violet-600 dark:text-violet-300">{saveMessage}</p>}
      </section>
    </main>
  );
}
