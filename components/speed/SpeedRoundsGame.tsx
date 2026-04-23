"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { isCorrectGroup, roundScore } from "@/lib/game/scoring";
import { SpeedTodayPayload } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type RoundResult = {
  roundNumber: number;
  score: number;
  timeRemaining: number;
  color: "yellow" | "green" | "blue" | "purple" | "timeout";
  label: string;
};

function shuffleWords(words: string[]): string[] {
  const next = [...words];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

function withShuffledRounds(payload: SpeedTodayPayload): SpeedTodayPayload {
  return {
    ...payload,
    rounds: payload.rounds.map((round) => ({
      ...round,
      sourceWords: shuffleWords(round.sourceWords)
    }))
  };
}

export default function SpeedRoundsGame() {
  const router = useRouter();
  const [payload, setPayload] = useState<SpeedTodayPayload | null>(null);
  const [roundIndex, setRoundIndex] = useState(0);
  const [seconds, setSeconds] = useState(60);
  const [selected, setSelected] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string>("");
  const [results, setResults] = useState<RoundResult[]>([]);
  const [playerName, setPlayerName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/speed-rounds/today")
      .then((response) => response.json())
      .then((json: SpeedTodayPayload) => setPayload(withShuffledRounds(json)));
  }, []);

  const isComplete = results.length === 4;

  useEffect(() => {
    if (!payload || isComplete) return;
    const timer = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          handleTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payload, roundIndex, isComplete]);

  const currentRound = payload?.rounds[roundIndex];

  const totalScore = useMemo(() => results.reduce((sum, result) => sum + result.score, 0), [results]);
  const totalTimeRemaining = useMemo(() => results.reduce((sum, result) => sum + result.timeRemaining, 0), [results]);

  const toggleWord = (word: string) => {
    setSelected((prev) => {
      if (prev.includes(word)) return prev.filter((entry) => entry !== word);
      if (prev.length >= 4) return prev;
      return [...prev, word];
    });
  };

  const moveNextRound = () => {
    setSelected([]);
    setFeedback("");
    setSeconds(60);
    setRoundIndex((prev) => prev + 1);
  };

  const handleTimeout = () => {
    setResults((prev) => {
      if (!currentRound || prev.length > roundIndex) return prev;
      const next = [
        ...prev,
        {
          roundNumber: roundIndex + 1,
          score: 0,
          timeRemaining: 0,
          color: "timeout" as const,
          label: "Timed out"
        }
      ];
      return next;
    });

    setTimeout(() => {
      if (roundIndex < 3) moveNextRound();
    }, 600);
  };

  const submitGuess = () => {
    if (!currentRound) return;
    if (selected.length !== 4) {
      setFeedback("Select exactly 4 words.");
      return;
    }

    const correctIndex = isCorrectGroup(selected, currentRound.groups);
    if (correctIndex === -1) {
      setFeedback("Incorrect group. -5 seconds.");
      setSeconds((prev) => Math.max(0, prev - 5));
      return;
    }

    const group = currentRound.groups[correctIndex];
    const score = roundScore(group.hiddenColor, seconds);

    setResults((prev) => [
      ...prev,
      {
        roundNumber: roundIndex + 1,
        score,
        timeRemaining: seconds,
        color: group.hiddenColor,
        label: group.label
      }
    ]);

    setFeedback(`Correct. ${group.hiddenColor.toUpperCase()} revealed.`);

    setTimeout(() => {
      if (roundIndex < 3) moveNextRound();
    }, 700);
  };

  const submitScore = async (event: FormEvent) => {
    event.preventDefault();
    if (!playerName.trim() || results.length !== 4) return;

    setSubmitting(true);
    const roundScores = results.map((result) => result.score);

    const response = await fetch("/api/speed-rounds/submit-score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        playerName,
        scoreTotal: totalScore,
        roundScores,
        totalTimeRemaining,
        playDate: payload?.playDate
      })
    });

    setSubmitting(false);

    if (!response.ok) {
      setFeedback("Could not submit score.");
      return;
    }

    const resultPayload = {
      playerName,
      totalScore,
      totalTimeRemaining,
      rounds: results,
      playDate: payload?.playDate
    };
    window.localStorage.setItem("alt-speed-last-result", JSON.stringify(resultPayload));
    router.push("/speed-rounds/results");
  };

  if (!payload) {
    return <p>Loading today’s rounds...</p>;
  }

  if (!currentRound && !isComplete) {
    return <p>No active round available.</p>;
  }

  if (isComplete) {
    return (
      <main className="space-y-4">
        <h1 className="text-2xl font-bold sm:text-3xl">Speed Rounds Complete</h1>
        <Card>
          <p className="text-lg font-semibold">Total score: {totalScore}</p>
          <p className="text-sm text-violet-600 dark:text-violet-300">Total time remaining: {totalTimeRemaining}</p>
          <div className="mt-3 space-y-1 text-sm">
            {results.map((result) => (
              <p key={result.roundNumber}>
                Round {result.roundNumber}: {result.score} ({result.label})
              </p>
            ))}
          </div>
        </Card>

        <form onSubmit={submitScore} className="space-y-2">
          <Input value={playerName} onChange={(event) => setPlayerName(event.target.value)} placeholder="Player name" />
          <Button type="submit" disabled={submitting || !playerName.trim()}>
            {submitting ? "Submitting..." : "Submit to Leaderboard"}
          </Button>
        </form>
      </main>
    );
  }

  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-bold sm:text-3xl">Speed Rounds</h1>
      <Card className="space-y-2">
        <p className="text-sm uppercase tracking-wide text-violet-500">Round {roundIndex + 1} / 4</p>
        <p className="text-xl font-semibold">Time: {seconds}s</p>
        <p className="text-xs text-violet-500">Wrong guess penalty: -5 seconds</p>
      </Card>

      <Card>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {currentRound!.sourceWords.map((word) => {
            const active = selected.includes(word);
            return (
              <button
                type="button"
                key={word}
                onClick={() => toggleWord(word)}
                className={`tile text-center ${active ? "ring-2 ring-violet-700" : ""}`}
              >
                {word}
              </button>
            );
          })}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap">
        <Button className="w-full sm:w-auto" onClick={submitGuess}>
          Submit Guess
        </Button>
        <Button className="w-full sm:w-auto" variant="outline" onClick={() => setSelected([])}>
          Clear Selection
        </Button>
      </div>

      {feedback && <p className="text-sm text-violet-600 dark:text-violet-300">{feedback}</p>}
    </main>
  );
}
