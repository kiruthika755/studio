"use client";

import { cn } from "@/lib/utils";
import type { Task } from "@/types";

type PriorityBadgeProps = {
  priority: Task["priority"];
  className?: string;
};

const priorityStyles = {
  High: "bg-red-500/20 text-red-700 dark:bg-red-700/30 dark:text-red-300 border-red-500/30",
  Medium: "bg-yellow-500/20 text-yellow-700 dark:bg-yellow-700/30 dark:text-yellow-300 border-yellow-500/30",
  Low: "bg-green-500/20 text-green-700 dark:bg-green-700/30 dark:text-green-300 border-green-500/30",
};

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  if (!priority) return null;

  return (
    <span
      className={cn(
        "rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        priorityStyles[priority],
        className
      )}
    >
      {priority}
    </span>
  );
}
