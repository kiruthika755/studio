"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type CategorySuggestionDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  suggestions: string[];
  onSelectCategory: (category: string) => void;
  taskText: string;
};

export function CategorySuggestionDialog({
  open,
  onOpenChange,
  suggestions,
  onSelectCategory,
  taskText,
}: CategorySuggestionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Categorize Your Task</DialogTitle>
          <DialogDescription>
            We've suggested some categories for your task:{" "}
            <span className="font-semibold text-foreground">{taskText}</span>.
            Pick one, or close this to leave it uncategorized.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap gap-2 py-4">
          {suggestions.map((category) => (
            <Button
              key={category}
              variant="outline"
              size="sm"
              onClick={() => onSelectCategory(category)}
            >
              {category}
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
