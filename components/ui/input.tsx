import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full rounded-md border border-violet-300 bg-white px-3 py-2 text-sm outline-none focus:border-violet-500 dark:border-violet-800 dark:bg-violet-950",
        className
      )}
      {...props}
    />
  );
}
