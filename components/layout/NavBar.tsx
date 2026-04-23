import Link from "next/link";

export function NavBar() {
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-3 border-b border-violet-200 pb-4 sm:items-center dark:border-violet-800">
      <Link href="/" className="text-xl font-bold tracking-tight">
        Alt Connections
      </Link>
      <nav className="grid w-full grid-cols-2 gap-2 text-sm sm:flex sm:w-auto sm:flex-wrap">
        <Link className="rounded-md border border-violet-300 px-3 py-2 text-center dark:border-violet-800" href="/workshop">
          Workshop
        </Link>
        <Link className="rounded-md border border-violet-300 px-3 py-2 text-center dark:border-violet-800" href="/speed-rounds">
          Speed Rounds
        </Link>
        <Link className="rounded-md border border-violet-300 px-3 py-2 text-center dark:border-violet-800" href="/speed-rounds/leaderboard">
          Leaderboard
        </Link>
        <Link className="rounded-md border border-violet-300 px-3 py-2 text-center dark:border-violet-800" href="/admin/login">
          Admin
        </Link>
      </nav>
    </header>
  );
}
