import { useState } from "react";
import { useListTodos, ListTodosFilter } from "@workspace/api-client-react";
import { TodoItem } from "@/components/todo-item";
import { Skeleton } from "@/components/ui/skeleton";
import { PenTool } from "lucide-react";

export function TodoList() {
  const [filter, setFilter] = useState<ListTodosFilter>("all");
  const { data: todos, isLoading } = useListTodos({ filter });

  const filters: { label: string; value: ListTodosFilter }[] = [
    { label: "All", value: "all" },
    { label: "Active", value: "active" },
    { label: "Completed", value: "completed" },
  ];

  return (
    <div className="space-y-4" data-testid="container-todo-list">
      <div className="flex items-center gap-1 bg-secondary/50 p-1 rounded-lg w-fit">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
              filter === f.value
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5"
            }`}
            data-testid={`filter-${f.value}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden flex flex-col divide-y divide-border">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center p-4 gap-4" data-testid={`skeleton-todo-${i}`}>
              <Skeleton className="h-6 w-6 rounded-full" />
              <Skeleton className="h-5 flex-1" />
            </div>
          ))
        ) : !todos || todos.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center" data-testid="empty-state">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center text-muted-foreground mb-4">
              <PenTool className="w-5 h-5 opacity-50" />
            </div>
            <p className="text-muted-foreground font-medium">No intentions found.</p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              {filter === "completed" 
                ? "You haven't completed any tasks yet." 
                : filter === "active" 
                ? "All caught up! Nothing active." 
                : "A clean page waiting for your thoughts."}
            </p>
          </div>
        ) : (
          <div className="flex flex-col">
            {todos.map((todo) => (
              <TodoItem key={todo.id} todo={todo} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
