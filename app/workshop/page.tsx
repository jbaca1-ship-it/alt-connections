"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { parseInputWords, uniqueWords } from "@/lib/board";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export default function WorkshopHome() {
  const [rawWords, setRawWords] = useState("");
  const [touched, setTouched] = useState(false);

  const parsed = useMemo(() => parseInputWords(rawWords), [rawWords]);
  const unique = useMemo(() => uniqueWords(parsed), [parsed]);

  const errors: string[] = [];
  if (touched && parsed.length !== 16) errors.push(`Expected 16 words, found ${parsed.length}.`);
  if (touched && unique.length !== parsed.length) errors.push("Words must be unique.");

  const canContinue = parsed.length === 16 && unique.length === 16;

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (!canContinue) return;
    window.location.href = `/workshop/new?words=${encodeURIComponent(unique.join(","))}`;
  };

  return (
    <main className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Workshop</h1>
      <p className="max-w-3xl text-violet-700 dark:text-violet-300">
        Import today’s human-made Connections board and build your own alternate category groupings from the same 16 words.
      </p>

      <Card className="space-y-3">
        <h2 className="text-lg font-semibold">Current access policy</h2>
        <p className="text-sm text-violet-600 dark:text-violet-300">
          Public users cannot publish category sets directly. Users can petition; admin creates official category boards.
        </p>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold">Paste 16 words</h2>
        <form onSubmit={onSubmit} className="mt-3 space-y-3">
          <Textarea
            value={rawWords}
            onChange={(event) => setRawWords(event.target.value)}
            placeholder="WORD1, WORD2, ..."
            className="h-40"
          />
          {errors.length > 0 && (
            <ul className="list-disc pl-5 text-sm text-red-600 dark:text-red-400">
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          )}
          <Button type="submit" disabled={!canContinue}>
            Continue to Petition
          </Button>
        </form>
      </Card>

      <Card id="extension-instructions" className="space-y-2">
        <h2 className="text-lg font-semibold">Install extension instructions</h2>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-violet-600 dark:text-violet-300">
          <li>Load `extension/` using `chrome://extensions` → Load unpacked.</li>
          <li>Open NYT Connections in your browser.</li>
          <li>Click the extension and confirm exactly 16 words found.</li>
          <li>Open Alt Connections Workshop.</li>
        </ol>
      </Card>

      <div className="grid grid-cols-1 gap-2 text-sm sm:flex sm:flex-wrap">
        <Link href="/workshop/drafts" className="rounded-md border border-violet-300 px-3 py-2 text-center dark:border-violet-800">
          Admin Local Drafts
        </Link>
        <Link href="/admin/login" className="rounded-md border border-violet-300 px-3 py-2 text-center dark:border-violet-800">
          Admin Login
        </Link>
      </div>
    </main>
  );
}
