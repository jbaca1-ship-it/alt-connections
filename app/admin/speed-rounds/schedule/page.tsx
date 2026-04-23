"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type Board = {
  id: string;
  title: string | null;
  status: string;
  authorName: string;
};

export default function SchedulePage() {
  const [boards, setBoards] = useState<Board[]>([]);
  const [playDate, setPlayDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedIds, setSelectedIds] = useState(["", "", "", ""]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/speed-rounds/boards?status=approved")
      .then((response) => response.json())
      .then((json) => setBoards(json.boards ?? []));
  }, []);

  const canSave = selectedIds.every((id) => id.length > 0) && new Set(selectedIds).size === 4;

  const autofill = () => {
    const ids = boards.slice(0, 4).map((board) => board.id);
    if (ids.length === 4) {
      setSelectedIds(ids);
    }
  };

  const saveSchedule = async () => {
    if (!canSave) return;

    const response = await fetch("/api/speed-rounds/schedule-set", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playDate, boardIds: selectedIds })
    });

    if (!response.ok) {
      setMessage("Could not save schedule set.");
      return;
    }

    setMessage("Schedule saved.");
  };

  const available = useMemo(() => boards.map((board) => ({ value: board.id, label: `${board.title ?? "Untitled"} (${board.authorName})` })), [boards]);

  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-bold sm:text-3xl">Schedule Speed Rounds</h1>
      <Card className="space-y-3">
        <p className="text-sm text-violet-600 dark:text-violet-300">Assign four approved boards to a specific play date.</p>

        <label className="text-sm">
          Play date
          <input
            type="date"
            value={playDate}
            onChange={(event) => setPlayDate(event.target.value)}
            className="mt-1 block rounded-md border border-violet-300 bg-white px-3 py-2 text-sm dark:border-violet-800 dark:bg-violet-950"
          />
        </label>

        <div className="grid gap-2 md:grid-cols-2">
          {[0, 1, 2, 3].map((roundIndex) => (
            <label key={roundIndex} className="text-sm">
              Round {roundIndex + 1}
              <select
                className="mt-1 block w-full rounded-md border border-violet-300 bg-white px-3 py-2 text-sm dark:border-violet-800 dark:bg-violet-950"
                value={selectedIds[roundIndex]}
                onChange={(event) => {
                  const next = [...selectedIds];
                  next[roundIndex] = event.target.value;
                  setSelectedIds(next);
                }}
              >
                <option value="">Select board</option>
                {available.map((board) => (
                  <option key={board.value} value={board.value}>
                    {board.label}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap">
          <Button className="w-full sm:w-auto" variant="outline" onClick={autofill}>
            Autofill from Approved Backlog
          </Button>
          <Button className="w-full sm:w-auto" onClick={saveSchedule} disabled={!canSave}>
            Save Daily Set
          </Button>
        </div>

        {message && <p className="text-sm text-violet-600 dark:text-violet-300">{message}</p>}
      </Card>
    </main>
  );
}
