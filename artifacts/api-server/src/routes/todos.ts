import { Router } from "express";
import { eq, desc } from "drizzle-orm";
import { db, todosTable } from "@workspace/db";
import {
  ListTodosQueryParams,
  CreateTodoBody,
  GetTodoParams,
  UpdateTodoParams,
  UpdateTodoBody,
  DeleteTodoParams,
  ToggleTodoParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/todos", async (req, res) => {
  const query = ListTodosQueryParams.safeParse(req.query);
  const filter = query.success ? query.data.filter : "all";

  const todos = await db
    .select()
    .from(todosTable)
    .orderBy(desc(todosTable.createdAt));

  const filtered =
    filter === "active"
      ? todos.filter((t) => !t.completed)
      : filter === "completed"
        ? todos.filter((t) => t.completed)
        : todos;

  res.json(
    filtered.map((t) => ({
      id: t.id,
      title: t.title,
      completed: t.completed,
      priority: t.priority ?? null,
      createdAt: t.createdAt.toISOString(),
      completedAt: t.completedAt ? t.completedAt.toISOString() : null,
    })),
  );
});

router.post("/todos", async (req, res) => {
  const body = CreateTodoBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const [todo] = await db
    .insert(todosTable)
    .values({
      title: body.data.title,
      priority: body.data.priority ?? "medium",
    })
    .returning();

  res.status(201).json({
    id: todo.id,
    title: todo.title,
    completed: todo.completed,
    priority: todo.priority ?? null,
    createdAt: todo.createdAt.toISOString(),
    completedAt: todo.completedAt ? todo.completedAt.toISOString() : null,
  });
});

router.get("/todos/stats", async (_req, res) => {
  const todos = await db.select().from(todosTable);
  const total = todos.length;
  const completed = todos.filter((t) => t.completed).length;
  const active = total - completed;
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

  res.json({ total, completed, active, completionRate });
});

router.get("/todos/:id", async (req, res) => {
  const params = GetTodoParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [todo] = await db
    .select()
    .from(todosTable)
    .where(eq(todosTable.id, params.data.id));

  if (!todo) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json({
    id: todo.id,
    title: todo.title,
    completed: todo.completed,
    priority: todo.priority ?? null,
    createdAt: todo.createdAt.toISOString(),
    completedAt: todo.completedAt ? todo.completedAt.toISOString() : null,
  });
});

router.patch("/todos/:id", async (req, res) => {
  const params = UpdateTodoParams.safeParse({ id: Number(req.params.id) });
  const body = UpdateTodoBody.safeParse(req.body);

  if (!params.success || !body.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const updates: Partial<typeof todosTable.$inferInsert> = {};
  if (body.data.title !== undefined) updates.title = body.data.title;
  if (body.data.priority !== undefined) updates.priority = body.data.priority;

  const [todo] = await db
    .update(todosTable)
    .set(updates)
    .where(eq(todosTable.id, params.data.id))
    .returning();

  if (!todo) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json({
    id: todo.id,
    title: todo.title,
    completed: todo.completed,
    priority: todo.priority ?? null,
    createdAt: todo.createdAt.toISOString(),
    completedAt: todo.completedAt ? todo.completedAt.toISOString() : null,
  });
});

router.delete("/todos/:id", async (req, res) => {
  const params = DeleteTodoParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  await db.delete(todosTable).where(eq(todosTable.id, params.data.id));
  res.status(204).send();
});

router.patch("/todos/:id/toggle", async (req, res) => {
  const params = ToggleTodoParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [existing] = await db
    .select()
    .from(todosTable)
    .where(eq(todosTable.id, params.data.id));

  if (!existing) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const nowCompleted = !existing.completed;
  const [todo] = await db
    .update(todosTable)
    .set({
      completed: nowCompleted,
      completedAt: nowCompleted ? new Date() : null,
    })
    .where(eq(todosTable.id, params.data.id))
    .returning();

  res.json({
    id: todo.id,
    title: todo.title,
    completed: todo.completed,
    priority: todo.priority ?? null,
    createdAt: todo.createdAt.toISOString(),
    completedAt: todo.completedAt ? todo.completedAt.toISOString() : null,
  });
});

export default router;
