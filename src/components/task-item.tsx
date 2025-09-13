"use client";

import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Task } from "@/types";
import { PriorityBadge } from "./priority-badge";

type TaskItemProps = {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
};

export function TaskItem({ task, onToggle, onDelete }: TaskItemProps) {
  return (
    <Card className="group transition-all duration-300 hover:shadow-md">
      <CardContent className="flex items-center gap-4 p-4">
        <Checkbox
          id={`task-${task.id}`}
          checked={task.completed}
          onCheckedChange={() => onToggle(task.id)}
          aria-label={`Mark task ${task.text} as ${task.completed ? 'not completed' : 'completed'}`}
        />
        <div className="flex-grow">
          <label
            htmlFor={`task-${task.id}`}
            className={cn(
              "cursor-pointer text-sm transition-colors",
              task.completed ? "text-muted-foreground line-through" : "text-foreground"
            )}
          >
            {task.text}
          </label>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {task.priority && (
            <PriorityBadge priority={task.priority} className="hidden sm:inline-flex" />
          )}
          {task.category && (
            <Badge variant="secondary" className="hidden shrink-0 sm:inline-flex">{task.category}</Badge>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
            onClick={() => onDelete(task.id)}
            aria-label={`Delete task ${task.text}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
