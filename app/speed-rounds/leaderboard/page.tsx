"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";

type Entry = {
  id: string;
  playerName: string;
  scoreTotal: number;
  totalTimeRemaining: number;
  round1Score: number;
  round2Score: number;
  round3Score: number;
  round4Score: number;
};

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<Entry[]>([]);

  useEffect(() => {
    fetch("/api/speed-rounds/leaderboard")
      .then((response) => response.json())
      .then((json) => setEntries(json.entries ?? []));
  }, []);

  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-bold sm:text-3xl">Daily Leaderboard</h1>
      <Card>
        <div className="space-y-2 md:hidden">
          {entries.map((entry, index) => (
            <article key={entry.id} className="rounded-md border border-violet-200 p-3 text-sm dark:border-violet-800">
              <p className="font-semibold">
                #{index + 1} · {entry.playerName}
              </p>
              <p>Score: {entry.scoreTotal}</p>
              <p>Time Remaining: {entry.totalTimeRemaining}</p>
              <p className="text-xs text-violet-500">
                Rounds: {[entry.round1Score, entry.round2Score, entry.round3Score, entry.round4Score].join(" / ")}
              </p>
            </article>
          ))}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-violet-200 dark:border-violet-800">
                <th className="py-2">Rank</th>
                <th className="py-2">Player</th>
                <th className="py-2">Score</th>
                <th className="py-2">Time Remaining</th>
                <th className="py-2">Rounds</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry, index) => (
                <tr key={entry.id} className="border-b border-violet-100 dark:border-violet-800">
                  <td className="py-2">{index + 1}</td>
                  <td className="py-2">{entry.playerName}</td>
                  <td className="py-2">{entry.scoreTotal}</td>
                  <td className="py-2">{entry.totalTimeRemaining}</td>
                  <td className="py-2">
                    {[entry.round1Score, entry.round2Score, entry.round3Score, entry.round4Score].join(" / ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </main>
  );
}
