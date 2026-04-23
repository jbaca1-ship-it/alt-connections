import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline" | "destructive";
};

export function Button({ className, variant = "default", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50",
        variant === "default" && "bg-violet-800 text-white dark:bg-violet-800 dark:text-violet-100",
        variant === "outline" && "border border-violet-300 bg-transparent text-violet-900 dark:border-violet-800 dark:text-violet-100",
        variant === "destructive" && "border border-red-400 bg-red-600 text-white dark:border-red-700",
        className
      )}
      {...props}
    />
  );
}
