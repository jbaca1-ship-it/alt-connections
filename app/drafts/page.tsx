import { redirect } from "next/navigation";

export default function LegacyDraftsRoute() {
  redirect("/workshop/drafts");
}
