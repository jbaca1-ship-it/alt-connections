import BoardEditor from "@/components/BoardEditor";

export const dynamic = "force-dynamic";

export default function AdminWorkshopEditorPage({
  searchParams
}: {
  searchParams?: { words?: string; draft?: string };
}) {
  const words = (searchParams?.words ?? "")
    .split(",")
    .map((word) => word.trim().toUpperCase())
    .filter(Boolean);
  const draftId = searchParams?.draft ?? null;

  return <BoardEditor initialWords={words} initialDraftId={draftId} />;
}
