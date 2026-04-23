"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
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

type Backlog = {
  draftCount: number;
  approvedCount: number;
  scheduledCount: number;
  publishedCount: number;
  daysOfContentRemaining: number;
};

type Submission = {
  id: string;
  displayName: string;
  createdAt: string;
  authorName: string;
};

type BoardGroup = {
  label: string;
  words: string[];
  hiddenColor: string;
};

type ExistingBoard = {
  id: string;
  title: string | null;
  authorName: string;
  difficulty: string;
  status: string;
  notes: string | null;
  sourceWords: string[];
  groups: BoardGroup[];
};

export default function AdminSpeedRoundsPage() {
  const [editingBoardId, setEditingBoardId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [authorName, setAuthorName] = useState("Admin");
  const [notes, setNotes] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [status, setStatus] = useState("draft");
  const [sourceRaw, setSourceRaw] = useState("");
  const [labels, setLabels] = useState(["", "", "", ""]);
  const [groupsRaw, setGroupsRaw] = useState(["", "", "", ""]);
  const [message, setMessage] = useState("");
  const [backlog, setBacklog] = useState<Backlog | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [approvedBoards, setApprovedBoards] = useState<ExistingBoard[]>([]);

  const sourceWords = useMemo(() => parseInputWords(sourceRaw), [sourceRaw]);
  const uniqueSource = useMemo(() => uniqueWords(sourceWords), [sourceWords]);
  const groups = useMemo(() => groupsRaw.map((raw) => parseGroupWords(raw)), [groupsRaw]);

  const validBoard =
    uniqueSource.length === 16 &&
    labels.every((label) => label.trim()) &&
    groups.every((group) => group.length === 4) &&
    new Set(groups.flat()).size === 16;

  const refreshMeta = () => {
    fetch("/api/speed-rounds/backlog")
      .then((response) => response.json())
      .then((json) => setBacklog(json));

    fetch("/api/speed-rounds/submissions")
      .then((response) => response.json())
      .then((json) => setSubmissions(json.submissions ?? []));

    fetch("/api/speed-rounds/boards?status=approved")
      .then((response) => response.json())
      .then((json) => {
        const boards = (json.boards ?? []) as ExistingBoard[];
        setApprovedBoards(boards);
      });
  };

  useEffect(() => {
    refreshMeta();
  }, []);

  const resetEditor = () => {
    setEditingBoardId(null);
    setTitle("");
    setAuthorName("Admin");
    setNotes("");
    setDifficulty("medium");
    setStatus("draft");
    setSourceRaw("");
    setLabels(["", "", "", ""]);
    setGroupsRaw(["", "", "", ""]);
    setMessage("");
  };

  const loadBoardIntoEditor = (board: ExistingBoard) => {
    setEditingBoardId(board.id);
    setTitle(board.title ?? "");
    setAuthorName(board.authorName);
    setNotes(board.notes ?? "");
    setDifficulty(board.difficulty);
    setStatus(board.status);
    setSourceRaw(board.sourceWords.join(", "));
    setLabels(board.groups.map((group) => group.label));
    setGroupsRaw(board.groups.map((group) => group.words.join(", ")));
    setMessage(`Loaded board ${board.id.slice(0, 8)} for editing.`);
  };

  const createOrUpdateBoard = async (event: FormEvent) => {
    event.preventDefault();
    if (!validBoard) return;

    const payload = {
      title,
      sourceWords: uniqueSource,
      groups: groups.map((groupWords, index) => ({
        label: labels[index],
        words: groupWords,
        hiddenColor: ["yellow", "green", "blue", "purple"][index]
      })),
      difficulty,
      status,
      authorName,
      notes
    };

    const endpoint = editingBoardId ? "/api/speed-rounds/update-board" : "/api/speed-rounds/create-board";
    const body = editingBoardId ? { boardId: editingBoardId, ...payload } : payload;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      setMessage(editingBoardId ? "Could not update board." : "Could not create board.");
      return;
    }

    setMessage(editingBoardId ? "Board updated." : "Board saved.");
    if (!editingBoardId) {
      resetEditor();
    }
    refreshMeta();
  };

  const actionSubmission = async (submissionId: string, action: "approve" | "reject" | "duplicate") => {
    if (action === "duplicate") {
      await fetch("/api/speed-rounds/duplicate-from-submission", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId })
      });
    }

    if (action === "approve" || action === "reject") {
      await fetch(`/api/speed-rounds/${action}-board`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId })
      });
    }

    refreshMeta();
  };

  return (
    <main className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold sm:text-3xl">Admin Speed Rounds</h1>
        <Link href="/admin/speed-rounds/schedule" className="rounded-md border border-violet-300 px-3 py-2 text-sm dark:border-violet-800">
          Open Scheduler
        </Link>
      </div>

      <Card>
        <h2 className="text-lg font-semibold">Backlog dashboard</h2>
        <div className="mt-2 grid grid-cols-2 gap-2 text-sm md:grid-cols-5">
          <p>Draft: {backlog?.draftCount ?? 0}</p>
          <p>Approved: {backlog?.approvedCount ?? 0}</p>
          <p>Scheduled: {backlog?.scheduledCount ?? 0}</p>
          <p>Published: {backlog?.publishedCount ?? 0}</p>
          <p>Days remaining: {backlog?.daysOfContentRemaining ?? 0}</p>
        </div>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">Approved boards</h2>
          <Button variant="outline" onClick={resetEditor}>
            Create New Mode
          </Button>
        </div>
        <div className="mt-3 space-y-2">
          {approvedBoards.length === 0 && <p className="text-sm text-violet-500">No approved boards found.</p>}
          {approvedBoards.map((board) => (
            <div key={board.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-violet-200 p-2 text-sm dark:border-violet-800">
              <div>
                <p className="font-medium">{board.title ?? "Untitled board"}</p>
                <p className="text-xs text-violet-500">
                  {board.id.slice(0, 8)} · {board.authorName} · {board.difficulty}
                </p>
              </div>
              <Button variant="outline" onClick={() => loadBoardIntoEditor(board)}>
                Edit
              </Button>
            </div>
          ))}
        </div>
      </Card>

      <form onSubmit={createOrUpdateBoard} className="space-y-3">
        <Card className="space-y-2">
          <h2 className="text-lg font-semibold">
            {editingBoardId ? `Edit board ${editingBoardId.slice(0, 8)}` : "Create board"}
          </h2>
          <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Title (optional)" />
          <Input value={authorName} onChange={(event) => setAuthorName(event.target.value)} placeholder="Author name" />
          <Textarea className="h-24" value={sourceRaw} onChange={(event) => setSourceRaw(event.target.value)} placeholder="16 source words" />
          <div className="grid gap-2 md:grid-cols-2">
            {[0, 1, 2, 3].map((index) => (
              <div key={index} className="space-y-2 rounded-md border border-violet-200 p-3 dark:border-violet-800">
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
                  className="h-20"
                  value={groupsRaw[index]}
                  onChange={(event) => {
                    const next = [...groupsRaw];
                    next[index] = event.target.value;
                    setGroupsRaw(next);
                  }}
                  placeholder="4 words"
                />
              </div>
            ))}
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            <select value={difficulty} onChange={(event) => setDifficulty(event.target.value)} className="rounded-md border border-violet-300 bg-white px-3 py-2 text-sm dark:border-violet-800 dark:bg-violet-950">
              <option value="easy">easy</option>
              <option value="medium">medium</option>
              <option value="hard">hard</option>
              <option value="tricky">tricky</option>
            </select>
            <select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-md border border-violet-300 bg-white px-3 py-2 text-sm dark:border-violet-800 dark:bg-violet-950">
              <option value="draft">draft</option>
              <option value="approved">approved</option>
              <option value="scheduled">scheduled</option>
              <option value="published">published</option>
              <option value="retired">retired</option>
            </select>
          </div>
          <Textarea className="h-20" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Notes" />
          <Button type="submit" disabled={!validBoard}>
            {editingBoardId ? "Update Board" : "Save Board"}
          </Button>
          {message && <p className="text-sm text-violet-600 dark:text-violet-300">{message}</p>}
        </Card>
      </form>

      <Card>
        <h2 className="text-lg font-semibold">Submission review queue</h2>
        <div className="mt-3 space-y-2">
          {submissions.length === 0 && <p className="text-sm text-violet-500">No submissions pending.</p>}
          {submissions.map((submission) => (
            <div key={submission.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-violet-200 p-2 text-sm dark:border-violet-800">
              <div>
                <p className="font-medium">{submission.displayName}</p>
                <p className="text-xs text-violet-500">{new Date(submission.createdAt).toLocaleString()}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => actionSubmission(submission.id, "duplicate")}>
                  Duplicate to Draft
                </Button>
                <Button variant="outline" onClick={() => actionSubmission(submission.id, "approve")}>
                  Approve
                </Button>
                <Button variant="destructive" onClick={() => actionSubmission(submission.id, "reject")}>
                  Reject
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </main>
  );
}
