import Link from "next/link";
import { Card } from "@/components/ui/card";

export default function LandingPage() {
  return (
    <main className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Alt Connections</h1>
      <p className="max-w-3xl text-violet-700 dark:text-violet-300">
        Alt Connections has two products: Workshop (import today’s human-made NYT board words and organize alternate groupings)
        and Speed Rounds (play original boards created for this site).
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="text-xl font-semibold">Workshop</h2>
          <p className="text-sm text-violet-600 dark:text-violet-300">
            Import the 16 visible NYT words and submit a petition for alternate categories. Only admin can publish category sets.
          </p>
          <Link href="/workshop" className="inline-block rounded-md border border-violet-300 px-3 py-2 text-sm dark:border-violet-800">
            Open Workshop
          </Link>
        </Card>

        <Card className="space-y-3">
          <h2 className="text-xl font-semibold">Speed Rounds</h2>
          <p className="text-sm text-violet-600 dark:text-violet-300">
            Daily 4-round timed game on original boards with scoring, penalties, and leaderboard.
          </p>
          <Link href="/speed-rounds" className="inline-block rounded-md border border-violet-300 px-3 py-2 text-sm dark:border-violet-800">
            Play Speed Rounds
          </Link>
        </Card>
      </div>

      <Card>
        <h3 className="font-semibold">Important distinction</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-violet-600 dark:text-violet-300">
          <li>Workshop uses the daily human-made NYT board words.</li>
          <li>Speed Rounds uses original boards created for this site.</li>
        </ul>
      </Card>
    </main>
  );
}
