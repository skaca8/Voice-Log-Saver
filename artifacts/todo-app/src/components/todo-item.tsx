import { useState, useRef, useEffect } from "react";
import { Todo, useToggleTodo, useDeleteTodo, useUpdateTodo, getListTodosQueryKey, getGetTodoStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Trash2, Edit2, Check, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface TodoItemProps {
  todo: Todo;
}

export function TodoItem({ todo }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  
  const toggle = useToggleTodo();
  const remove = useDeleteTodo();
  const update = useUpdateTodo();
  
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
    }
  }, [isEditing]);

  const invalidateQueries = () => {
    queryClient.invalidateQueries({ queryKey: getListTodosQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetTodoStatsQueryKey() });
  };

  const handleToggle = () => {
    toggle.mutate(
      { id: todo.id },
      { onSuccess: invalidateQueries }
    );
  };

  const handleDelete = () => {
    remove.mutate(
      { id: todo.id },
      { onSuccess: invalidateQueries }
    );
  };

  const handleSaveEdit = () => {
    if (editTitle.trim() === "") {
      setEditTitle(todo.title);
      setIsEditing(false);
      return;
    }
    
    if (editTitle !== todo.title) {
      update.mutate(
        { id: todo.id, data: { title: editTitle } },
        { 
          onSuccess: () => {
            setIsEditing(false);
            invalidateQueries();
          } 
        }
      );
    } else {
      setIsEditing(false);
    }
  };

  const handleCancelEdit = () => {
    setEditTitle(todo.title);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSaveEdit();
    } else if (e.key === "Escape") {
      handleCancelEdit();
    }
  };

  const priorityColors = {
    high: "bg-destructive/10 text-destructive border-destructive/20",
    medium: "bg-accent/10 text-accent border-accent/20",
    low: "bg-primary/10 text-primary border-primary/20",
  };

  return (
    <div 
      className="group flex items-center gap-4 p-4 hover:bg-muted/30 transition-colors animate-in fade-in slide-in-from-top-2 duration-300"
      data-testid={`todo-item-${todo.id}`}
    >
      <Checkbox
        checked={todo.completed}
        onCheckedChange={handleToggle}
        disabled={toggle.isPending || remove.isPending || update.isPending}
        className={cn(
          "w-6 h-6 rounded-full border-2 transition-all data-[state=checked]:bg-primary data-[state=checked]:border-primary flex-shrink-0",
          todo.completed && "checkbox-animate-in"
        )}
        data-testid={`checkbox-todo-${todo.id}`}
      />
      
      <div className="flex-1 flex items-center gap-3 min-w-0">
        {isEditing ? (
          <div className="flex-1 flex items-center gap-2">
            <Input
              ref={inputRef}
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={handleSaveEdit}
              className="h-8 text-base bg-background"
              disabled={update.isPending}
              data-testid={`input-edit-todo-${todo.id}`}
            />
          </div>
        ) : (
          <span 
            className={cn(
              "text-base font-medium truncate transition-all duration-300",
              todo.completed ? "text-muted-foreground line-through opacity-70" : "text-foreground"
            )}
            onDoubleClick={() => setIsEditing(true)}
            data-testid={`text-todo-title-${todo.id}`}
          >
            {todo.title}
          </span>
        )}
        
        {!isEditing && todo.priority && (
          <span 
            className={cn(
              "text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full border whitespace-nowrap",
              priorityColors[todo.priority],
              todo.completed && "opacity-50"
            )}
            data-testid={`badge-priority-${todo.id}`}
          >
            {todo.priority}
          </span>
        )}
      </div>

      <div className={cn("flex gap-1 transition-opacity", isEditing ? "opacity-100" : "opacity-0 group-hover:opacity-100")}>
        {!isEditing ? (
          <>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsEditing(true)}
              disabled={remove.isPending || toggle.isPending}
              className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
              data-testid={`button-edit-todo-${todo.id}`}
            >
              <Edit2 className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDelete}
              disabled={remove.isPending || toggle.isPending}
              className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
              data-testid={`button-delete-todo-${todo.id}`}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="ghost"
              size="icon"
              onMouseDown={(e) => { e.preventDefault(); handleSaveEdit(); }}
              disabled={update.isPending}
              className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
              data-testid={`button-save-edit-${todo.id}`}
            >
              <Check className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onMouseDown={(e) => { e.preventDefault(); handleCancelEdit(); }}
              disabled={update.isPending}
              className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
              data-testid={`button-cancel-edit-${todo.id}`}
            >
              <X className="w-4 h-4" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
