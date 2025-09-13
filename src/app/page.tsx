"use client";

import { useState, useEffect, useTransition } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Loader2, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import type { Task } from "@/types";
import { TaskItem } from "@/components/task-item";
import { CategorySuggestionDialog } from "@/components/category-suggestion-dialog";
import { suggestCategory } from "@/ai/flows/suggest-category";
import { suggestPriority } from "@/ai/flows/suggest-priority";
import { Skeleton } from "@/components/ui/skeleton";

const NewTaskSchema = z.object({
  taskText: z.string().min(1, "Task cannot be empty."),
});
type NewTaskForm = z.infer<typeof NewTaskSchema>;

const LOCAL_STORAGE_KEY = "taskmaster-tasks";

// A promise that can be resolved from the outside.
class Future<T> {
    promise: Promise<T>;
    resolve!: (value: T | PromiseLike<T>) => void;
    reject!: (reason?: any) => void;

    constructor() {
        this.promise = new Promise((resolve, reject) => {
            this.resolve = resolve;
            this.reject = reject;
        });
    }
}

let closeDialogFuture: Future<void> | null = null;

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [isAiPending, startAiTransition] = useTransition();

  const [suggestionState, setSuggestionState] = useState<{
    open: boolean;
    suggestions: string[];
    taskId: string | null;
    taskText: string;
  }>({ open: false, suggestions: [], taskId: null, taskText: "" });

  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewTaskForm>({
    resolver: zodResolver(NewTaskSchema),
  });

  useEffect(() => {
    setIsClient(true);
    try {
      const storedTasks = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (storedTasks) {
        setTasks(JSON.parse(storedTasks));
      }
    } catch (error) {
      console.error("Failed to load tasks from localStorage", error);
    }
  }, []);

  useEffect(() => {
    if (isClient) {
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(tasks));
      } catch (error) {
        console.error("Failed to save tasks to localStorage", error);
      }
    }
  }, [tasks, isClient]);
  
  const handleAddTask: SubmitHandler<NewTaskForm> = (data) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      text: data.taskText,
      completed: false,
    };

    setTasks((prev) => [newTask, ...prev]);
    reset();

    startAiTransition(async () => {
      try {
        const [categoryResult, priorityResult] = await Promise.all([
          suggestCategory({ task: newTask.text }),
          suggestPriority({ task: newTask.text }),
        ]);

        if (priorityResult.priority) {
            setTasks(prev => prev.map(t => t.id === newTask.id ? { ...t, priority: priorityResult.priority } : t));
        }

        if (categoryResult.categories && categoryResult.categories.length > 0) {
          setSuggestionState({
            open: true,
            suggestions: categoryResult.categories,
            taskId: newTask.id,
            taskText: newTask.text,
          });
        }
      } catch (error) {
        console.error("AI enhancement failed:", error);
        toast({
          variant: "destructive",
          title: "AI Error",
          description: "Could not get AI enhancements for the task.",
        });
      }
    });
  };

  const handleToggleTask = (id: string) => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };
  
  const handleSetCategory = (category: string) => {
    if (!suggestionState.taskId) return;
    
    setTasks(tasks.map((task) => 
      task.id === suggestionState.taskId ? { ...task, category } : task
    ));
    
    // Close the dialog and resolve the future if it exists.
    setSuggestionState({ open: false, suggestions: [], taskId: null, taskText: "" });
    if (closeDialogFuture) {
      closeDialogFuture.resolve();
      closeDialogFuture = null;
    }
  };
  
  const handleBulkCategorize = () => {
    startAiTransition(async () => {
      const uncategorizedTasks = tasks.filter(task => !task.category);

      if (uncategorizedTasks.length === 0) {
        toast({
          title: "No Tasks to Categorize",
          description: "All your tasks already have a category.",
        });
        return;
      }
      
      for (const task of uncategorizedTasks) {
        try {
          const result = await suggestCategory({ task: task.text });
          if (result.categories && result.categories.length > 0) {
              closeDialogFuture = new Future();
              setSuggestionState({
                open: true,
                suggestions: result.categories,
                taskId: task.id,
                taskText: task.text,
              });
              // Wait for the user to select a category or close the dialog.
              await closeDialogFuture.promise;
          }
        } catch (error) {
          console.error("AI enhancement failed for task:", task.text, error);
          toast({
            variant: "destructive",
            title: "AI Error",
            description: `Could not get category suggestions for "${task.text}".`,
          });
        }
      }
    });
  };

  const onSuggestionOpenChange = (open: boolean) => {
    setSuggestionState(prev => ({ ...prev, open }));
    // If the dialog is being closed, and we are in a bulk operation,
    // resolve the future to continue to the next task.
    if (!open && closeDialogFuture) {
      closeDialogFuture.resolve();
      closeDialogFuture = null;
    }
  };

  return (
    <>
      <div className="flex min-h-screen w-full flex-col items-center bg-background p-4 sm:p-8">
        <div className="w-full max-w-2xl">
          <header className="mb-8 flex flex-col items-center text-center">
             <Button
                variant="ghost"
                size="icon"
                className="mb-4 h-16 w-16 rounded-2xl bg-card transition-transform hover:scale-105"
                onClick={handleBulkCategorize}
                disabled={isAiPending}
                aria-label="Get AI category suggestions for tasks"
              >
                {isAiPending ? (
                  <Loader2 className="h-8 w-8 animate-spin" />
                ) : (
                  <Sparkles className="h-8 w-8" />
                )}
             </Button>
            <h1 className="font-headline text-4xl font-bold tracking-tighter sm:text-5xl">
              penmAI todo
            </h1>
            <p className="mt-2 text-muted-foreground">
              A sleek, minimalist, and functional to-do list.
            </p>
          </header>

          <main>
            <form
              onSubmit={handleSubmit(handleAddTask)}
              className="mb-6 flex items-start gap-2"
            >
              <div className="flex-grow">
                <Input
                  {...register("taskText")}
                  placeholder="What needs to be done?"
                  className="text-base"
                  aria-invalid={errors.taskText ? "true" : "false"}
                />
                {errors.taskText && (
                  <p className="mt-1 text-sm text-destructive">{errors.taskText.message}</p>
                )}
              </div>
              <Button type="submit" disabled={isSubmitting || isAiPending}>
                {(isSubmitting || isAiPending) ? (
                   <Loader2 className="animate-spin" />
                ) : (
                  <>
                    <Plus className="hidden sm:inline-block" /> Add Task
                  </>
                )}
              </Button>
            </form>

            <div className="space-y-3">
              {isClient && tasks.length === 0 && (
                <div className="text-center text-muted-foreground py-10 rounded-lg border-2 border-dashed">
                  <p className="font-medium">Your task list is empty.</p>
                  <p className="text-sm">Add a new task to get started!</p>
                </div>
              )}
              {isClient && tasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggle={handleToggleTask}
                  onDelete={handleDeleteTask}
                />
              ))}
              {!isClient && Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="p-4">
                  <div className="flex items-center gap-4">
                      <Skeleton className="h-6 w-6 rounded-sm" />
                      <Skeleton className="h-4 w-3/4 rounded" />
                  </div>
                </Card>
              ))}
            </div>
          </main>
        </div>
      </div>
      <CategorySuggestionDialog 
        open={suggestionState.open}
        onOpenChange={onSuggestionOpenChange}
        suggestions={suggestionState.suggestions}
        taskText={suggestionState.taskText}
        onSelectCategory={handleSetCategory}
      />
    </>
  );
}
