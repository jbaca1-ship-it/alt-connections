"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import { parseInputWords, uniqueWords } from "@/lib/board";

export default function HomePage() {
  const router = useRouter();
  const [rawWords, setRawWords] = useState("");
  const [touched, setTouched] = useState(false);

  const parsed = useMemo(() => parseInputWords(rawWords), [rawWords]);
  const unique = useMemo(() => uniqueWords(parsed), [parsed]);

  const errors: string[] = [];
  if (touched && parsed.length !== 16) {
    errors.push(`Expected 16 words, found ${parsed.length}.`);
  }
  if (touched && unique.length !== parsed.length) {
    errors.push("Words must be unique.");
  }

  const canSubmit = parsed.length === 16 && unique.length === 16;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setTouched(true);
    if (!canSubmit) return;

    const params = new URLSearchParams({
      words: unique.join(",")
    });
    router.push(`/new?${params.toString()}`);
  };

  return (
    <main className="space-y-8">
      <header className="space-y-3">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl sm:text-4xl">Alt Connections</h1>
        <p className="max-w-3xl text-base text-violet-700 dark:text-violet-300">
          Import today’s human-made Connections board and build your own alternate category groupings
          from the same 16 words.
        </p>
        <a
          href="#extension-instructions"
          className="inline-block rounded-md border border-violet-300 px-3 py-2 text-sm dark:border-violet-800"
        >
          Extension Instructions
        </a>
      </header>

      <section
        id="extension-instructions"
        className="rounded-xl border border-violet-200 bg-white p-5 shadow-sm dark:border-violet-800 dark:bg-violet-950/70"
      >
        <h2 className="text-lg font-semibold">Manual paste fallback</h2>
        <p className="mt-2 text-sm text-violet-600 dark:text-violet-300">
          Paste 16 words separated by commas or new lines.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <textarea
            value={rawWords}
            onChange={(event) => setRawWords(event.target.value)}
            placeholder="WORD1, WORD2, WORD3..."
            className="h-40 w-full rounded-md border border-violet-300 bg-white p-3 text-sm outline-none ring-0 focus:border-violet-500 dark:border-violet-800 dark:bg-violet-950"
          />

          {errors.length > 0 && (
            <ul className="space-y-1 text-sm text-red-600 dark:text-red-400">
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          )}

          <button
            type="submit"
            className="rounded-md bg-violet-800 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-violet-800 dark:text-violet-100"
            disabled={!canSubmit}
          >
            Open Editor
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-violet-200 bg-white p-5 shadow-sm dark:border-violet-800 dark:bg-violet-950/70">
        <h2 className="text-lg font-semibold">Chrome extension instructions</h2>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-violet-700 dark:text-violet-300">
          <li>Open the NYT Connections page in Chrome.</li>
          <li>Click the Alt Connections extension icon.</li>
          <li>Preview the 16 detected words.</li>
          <li>Click “Open Alt Connections Editor”.</li>
        </ol>
        <p className="mt-3 text-xs text-violet-500 dark:text-violet-400">
          The extension only reads words from the currently open page you already loaded.
        </p>
      </section>

      <nav className="flex items-center gap-3 text-sm">
        <Link href="/drafts" className="rounded-md border border-violet-300 px-3 py-2 dark:border-violet-800">
          View Saved Drafts
        </Link>
        <Link href="/new" className="rounded-md border border-violet-300 px-3 py-2 dark:border-violet-800">
          Open Empty Editor
        </Link>
      </nav>
    </main>
  );
}
