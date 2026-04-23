"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BoardDraft } from "@/lib/types";
import { deleteDraft, duplicateDraft, getDrafts, upsertDraft } from "@/lib/storage";

type DraftsPageProps = {
  basePath?: string;
};

export default function DraftsPage({ basePath = "/workshop/admin/new" }: DraftsPageProps) {
  const [drafts, setDrafts] = useState<BoardDraft[]>([]);

  const refresh = () => {
    setDrafts(getDrafts());
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleDuplicate = (draft: BoardDraft) => {
    const copy = duplicateDraft(draft);
    upsertDraft(copy);
    refresh();
  };

  const handleDelete = (id: string) => {
    deleteDraft(id);
    refresh();
  };

  return (
    <main className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Saved Drafts</h1>
          <p className="mt-1 text-sm text-violet-600 dark:text-violet-300">Drafts are stored locally in your browser.</p>
        </div>
        <Link href="/workshop" className="rounded border border-violet-300 px-3 py-2 text-sm dark:border-violet-800">
          Workshop
        </Link>
      </header>

      {drafts.length === 0 ? (
        <p className="rounded-xl border border-violet-200 bg-white p-4 text-sm text-violet-600 dark:border-violet-800 dark:bg-violet-950/70 dark:text-violet-300">
          No drafts yet.
        </p>
      ) : (
        <div className="space-y-3">
          {drafts.map((draft) => (
            <article key={draft.id} className="rounded-xl border border-violet-200 bg-white p-4 dark:border-violet-800 dark:bg-violet-950/70">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold">{draft.sourceWords.slice(0, 4).join(", ")}...</h2>
                  <p className="mt-1 text-xs text-violet-500">Updated: {new Date(draft.updatedAt).toLocaleString()}</p>
                </div>
                <div className="flex gap-2 text-sm">
                  <Link href={`${basePath}?draft=${draft.id}`} className="rounded border border-violet-300 px-3 py-1 dark:border-violet-800">
                    Open
                  </Link>
                  <button onClick={() => handleDuplicate(draft)} className="rounded border border-violet-300 px-3 py-1 dark:border-violet-800">
                    Duplicate
                  </button>
                  <button
                    onClick={() => handleDelete(draft.id)}
                    className="rounded border border-red-300 px-3 py-1 text-red-700 dark:border-red-800 dark:text-red-300"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
