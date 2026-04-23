import { redirect } from "next/navigation";

export default function LegacyNewRoute({
  searchParams
}: {
  searchParams?: { words?: string; draft?: string };
}) {
  const params = new URLSearchParams();
  if (searchParams?.words) params.set("words", searchParams.words);
  if (searchParams?.draft) params.set("draft", searchParams.draft);
  const query = params.toString();
  redirect(`/workshop/admin/new${query ? `?${query}` : ""}`);
}
