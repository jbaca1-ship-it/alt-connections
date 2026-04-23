import WorkshopPetitionClient from "@/components/workshop/WorkshopPetitionClient";
import { normalizeWords } from "@/lib/board";

export const dynamic = "force-dynamic";

export default function WorkshopPetitionPage({
  searchParams
}: {
  searchParams?: { words?: string };
}) {
  const words = normalizeWords((searchParams?.words ?? "").split(",").map((word) => word.trim()).filter(Boolean));

  return <WorkshopPetitionClient words={words} />;
}
