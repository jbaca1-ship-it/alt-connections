import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-xl border border-violet-200 bg-white p-4 shadow-sm dark:border-violet-800 dark:bg-violet-950/70", className)} {...props} />;
}
