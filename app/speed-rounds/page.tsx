import Link from "next/link";
import SpeedRoundsGame from "@/components/speed/SpeedRoundsGame";

export default function SpeedRoundsPage() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-2 text-sm sm:flex sm:flex-wrap">
        <Link href="/speed-rounds/leaderboard" className="rounded-md border border-violet-300 px-3 py-2 text-center dark:border-violet-800">
          Daily Leaderboard
        </Link>
        <Link href="/speed-rounds/submit" className="rounded-md border border-violet-300 px-3 py-2 text-center dark:border-violet-800">
          Submit Puzzle
        </Link>
      </div>
      <SpeedRoundsGame />
    </div>
  );
}
