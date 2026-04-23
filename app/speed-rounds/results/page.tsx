"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";

type LastResult = {
  playerName: string;
  totalScore: number;
  totalTimeRemaining: number;
  rounds: Array<{ roundNumber: number; score: number; timeRemaining: number; label: string }>;
};

export default function ResultsPage() {
  const [result, setResult] = useState<LastResult | null>(null);

  useEffect(() => {
    const raw = window.localStorage.getItem("alt-speed-last-result");
    if (!raw) return;
    try {
      setResult(JSON.parse(raw));
    } catch {
      setResult(null);
    }
  }, []);

  if (!result) {
    return (
      <main className="space-y-4">
        <h1 className="text-2xl font-bold sm:text-3xl">Results</h1>
        <p>No recent result found.</p>
        <Link href="/speed-rounds" className="text-sm underline">
          Play today
        </Link>
      </main>
    );
  }

  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-bold sm:text-3xl">Daily Results</h1>
      <Card>
        <p className="font-semibold">{result.playerName}</p>
        <p>Total score: {result.totalScore}</p>
        <p>Total time remaining: {result.totalTimeRemaining}</p>
      </Card>
      <Card>
        <h2 className="font-semibold">Round breakdown</h2>
        <div className="mt-2 space-y-1 text-sm">
          {result.rounds.map((round) => (
            <p key={round.roundNumber}>
              Round {round.roundNumber}: {round.score} ({round.label})
            </p>
          ))}
        </div>
      </Card>
      <p className="text-sm text-violet-600 dark:text-violet-300">Play tomorrow for a new daily session.</p>
      <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap">
        <Link href="/speed-rounds/leaderboard" className="rounded-md border border-violet-300 px-3 py-2 text-center text-sm dark:border-violet-800">
          Leaderboard
        </Link>
        <Link href="/speed-rounds" className="rounded-md border border-violet-300 px-3 py-2 text-center text-sm dark:border-violet-800">
          Play Again
        </Link>
      </div>
    </main>
  );
}
