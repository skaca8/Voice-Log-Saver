import { useState } from "react";
import { useCreateTodo, getListTodosQueryKey, getGetTodoStatsQueryKey, TodoInputPriority } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Flag } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function TodoInput() {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<TodoInputPriority | null>(null);
  
  const createTodo = useCreateTodo();
  const queryClient = useQueryClient();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    createTodo.mutate(
      { data: { title: title.trim(), priority: priority || undefined } },
      {
        onSuccess: () => {
          setTitle("");
          setPriority(null);
          queryClient.invalidateQueries({ queryKey: getListTodosQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetTodoStatsQueryKey() });
        },
      }
    );
  };

  const priorityColors = {
    high: "text-destructive",
    medium: "text-accent",
    low: "text-primary",
  };

  return (
    <form onSubmit={handleSubmit} className="relative flex items-center shadow-sm rounded-xl bg-card border focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all overflow-hidden" data-testid="form-add-todo">
      
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            type="button"
            variant="ghost" 
            size="icon" 
            className={`absolute left-2 h-8 w-8 rounded-lg hover:bg-muted ${priority ? priorityColors[priority] : "text-muted-foreground"}`}
            data-testid="button-priority-selector"
          >
            <Flag className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-32">
          <DropdownMenuItem onClick={() => setPriority(null)} className="text-muted-foreground" data-testid="menuitem-priority-none">
            None
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setPriority("low")} className={priorityColors.low} data-testid="menuitem-priority-low">
            Low Priority
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setPriority("medium")} className={priorityColors.medium} data-testid="menuitem-priority-medium">
            Medium Priority
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setPriority("high")} className={priorityColors.high} data-testid="menuitem-priority-high">
            High Priority
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Write a new intention..."
        className="border-0 shadow-none focus-visible:ring-0 pl-12 pr-12 h-14 text-base font-medium placeholder:text-muted-foreground/60 bg-transparent"
        disabled={createTodo.isPending}
        data-testid="input-todo-title"
      />

      <Button 
        type="submit" 
        size="icon" 
        disabled={!title.trim() || createTodo.isPending}
        className="absolute right-2 h-10 w-10 rounded-lg shadow-none"
        data-testid="button-submit-todo"
      >
        <Plus className="w-5 h-5" />
      </Button>
    </form>
  );
}
