import { useGetTodoStats } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";

export function TodoStats() {
  const { data: stats, isLoading } = useGetTodoStats();

  if (isLoading) {
    return (
      <div className="bg-card rounded-2xl p-6 shadow-sm border space-y-4" data-testid="skeleton-stats">
        <div className="flex justify-between">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-5 w-12" />
        </div>
        <Skeleton className="h-2 w-full rounded-full" />
        <div className="flex gap-4">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-16" />
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="bg-card rounded-2xl p-6 shadow-sm border flex flex-col gap-5 transition-all" data-testid="container-stats">
      <div className="flex justify-between items-end">
        <h2 className="text-lg font-serif font-medium text-foreground">Progress</h2>
        <span className="text-2xl font-sans font-light text-primary" data-testid="text-completion-rate">
          {Math.round(stats.completionRate)}%
        </span>
      </div>
      
      <Progress value={stats.completionRate} className="h-2 bg-secondary" indicatorClassName="bg-primary" data-testid="progress-stats" />
      
      <div className="flex gap-6 text-sm text-muted-foreground font-medium">
        <div className="flex items-center gap-1.5" data-testid="stat-completed">
          <span className="w-2 h-2 rounded-full bg-primary" />
          <span>{stats.completed} Done</span>
        </div>
        <div className="flex items-center gap-1.5" data-testid="stat-active">
          <span className="w-2 h-2 rounded-full bg-accent" />
          <span>{stats.active} Remaining</span>
        </div>
      </div>
    </div>
  );
}
