import * as React from "react";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded-md border border-violet-300 bg-white p-3 text-sm outline-none focus:border-violet-500 dark:border-violet-800 dark:bg-violet-950",
        className
      )}
      {...props}
    />
  );
}
