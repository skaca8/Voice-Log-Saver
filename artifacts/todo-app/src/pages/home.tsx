import { TodoStats } from "@/components/todo-stats";
import { TodoInput } from "@/components/todo-input";
import { TodoList } from "@/components/todo-list";
import { Leaf } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center py-12 px-4 sm:px-6">
      <main className="w-full max-w-2xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both">
        
        <header className="flex flex-col items-center text-center space-y-3 mb-10">
          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-2 shadow-sm border border-primary/20">
            <Leaf className="w-6 h-6" />
          </div>
          <h1 className="text-4xl font-semibold text-foreground" data-testid="text-app-title">
            Notebook
          </h1>
          <p className="text-muted-foreground text-sm font-medium tracking-wide uppercase" data-testid="text-app-subtitle">
            Daily Intentions
          </p>
        </header>

        <section className="space-y-6">
          <TodoStats />
          <TodoInput />
          <TodoList />
        </section>

      </main>
    </div>
  );
}
