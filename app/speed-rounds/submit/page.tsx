"use client";

import { FormEvent, useMemo, useState } from "react";
import { parseInputWords, uniqueWords } from "@/lib/board";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

function parseGroupWords(raw: string): string[] {
  return raw
    .split(/[\n,]/g)
    .map((word) => word.trim().toUpperCase())
    .filter(Boolean);
}

export default function SubmitBoardPage() {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [sourceRaw, setSourceRaw] = useState("");
  const [labels, setLabels] = useState(["", "", "", ""]);
  const [groupsRaw, setGroupsRaw] = useState(["", "", "", ""]);
  const [notes, setNotes] = useState("");
  const [ack, setAck] = useState(false);
  const [status, setStatus] = useState("");

  const sourceWords = useMemo(() => parseInputWords(sourceRaw), [sourceRaw]);
  const uniqueSource = useMemo(() => uniqueWords(sourceWords), [sourceWords]);
  const groups = useMemo(() => groupsRaw.map((raw) => parseGroupWords(raw)), [groupsRaw]);

  const groupWordCount = groups.reduce((sum, group) => sum + group.length, 0);
  const allGroupedWords = groups.flat();

  const canSubmit =
    displayName.trim().length > 0 &&
    sourceWords.length === 16 &&
    uniqueSource.length === 16 &&
    labels.every((label) => label.trim()) &&
    groups.every((group) => group.length === 4) &&
    groupWordCount === 16 &&
    new Set(allGroupedWords).size === 16 &&
    ack;

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;

    const payload = {
      displayName,
      email,
      title: "Community Submission",
      sourceWords: uniqueSource,
      groups: groups.map((groupWords, index) => ({
        label: labels[index],
        words: groupWords,
        hiddenColor: ["yellow", "green", "blue", "purple"][index]
      })),
      difficulty: "medium",
      authorName: displayName,
      notes,
      originalWorkAck: ack,
      status: "submission"
    };

    const response = await fetch("/api/speed-rounds/submit-board", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      setStatus("Could not submit board.");
      return;
    }

    setStatus("Submission received. It is now in admin review queue.");
  };

  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-bold sm:text-3xl">Submit a Speed Rounds Board</h1>
      <p className="text-sm text-violet-600 dark:text-violet-300">Community submissions are reviewed by admin. Structural validation only.</p>

      <form onSubmit={onSubmit} className="space-y-4">
        <Card className="space-y-2">
          <Input value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="Display name" />
          <Input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email (optional)" />
          <Textarea
            className="h-28"
            value={sourceRaw}
            onChange={(event) => setSourceRaw(event.target.value)}
            placeholder="Paste 16 source words, comma or newline separated"
          />
          <p className="text-xs text-violet-500">Detected words: {sourceWords.length} (unique {uniqueSource.length})</p>
        </Card>

        <div className="grid gap-3 md:grid-cols-2">
          {[0, 1, 2, 3].map((index) => (
            <Card key={index} className="space-y-2">
              <Input
                value={labels[index]}
                onChange={(event) => {
                  const next = [...labels];
                  next[index] = event.target.value;
                  setLabels(next);
                }}
                placeholder={`Category label ${index + 1}`}
              />
              <Textarea
                className="h-24"
                value={groupsRaw[index]}
                onChange={(event) => {
                  const next = [...groupsRaw];
                  next[index] = event.target.value;
                  setGroupsRaw(next);
                }}
                placeholder="4 words for this category"
              />
            </Card>
          ))}
        </div>

        <Card className="space-y-2">
          <Textarea className="h-24" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Notes (optional)" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={ack} onChange={(event) => setAck(event.target.checked)} />
            I confirm this submission is original work.
          </label>
          <Button type="submit" disabled={!canSubmit}>
            Submit for Review
          </Button>
          {status && <p className="text-sm text-violet-600 dark:text-violet-300">{status}</p>}
        </Card>
      </form>
    </main>
  );
}
