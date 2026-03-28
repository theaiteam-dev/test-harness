import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

const store = new Map<string, Todo>();
let nextId = 1;

export function resetStore() {
  store.clear();
  nextId = 1;
}

const todos = new Hono();

todos.get("/", (c) => {
  const items = Array.from(store.values());
  return c.json(items);
});

todos.get("/:id", (c) => {
  const todo = store.get(c.req.param("id"));
  if (!todo) throw new HTTPException(404, { message: "Todo not found" });
  return c.json(todo);
});

todos.post("/", async (c) => {
  const body = await c.req.json<{ title?: string }>();
  if (!body.title || typeof body.title !== "string" || !body.title.trim()) {
    throw new HTTPException(400, { message: "Title is required" });
  }

  const todo: Todo = {
    id: String(nextId++),
    title: body.title.trim(),
    completed: false,
    createdAt: new Date().toISOString(),
  };
  store.set(todo.id, todo);
  return c.json(todo, 201);
});

todos.patch("/:id", async (c) => {
  const todo = store.get(c.req.param("id"));
  if (!todo) throw new HTTPException(404, { message: "Todo not found" });

  const body = await c.req.json<{ title?: string; completed?: boolean }>();

  if (body.title !== undefined) {
    if (typeof body.title !== "string" || !body.title.trim()) {
      throw new HTTPException(400, { message: "Title must be a non-empty string" });
    }
    todo.title = body.title.trim();
  }
  if (body.completed !== undefined) {
    if (typeof body.completed !== "boolean") {
      throw new HTTPException(400, { message: "Completed must be a boolean" });
    }
    todo.completed = body.completed;
  }

  store.set(todo.id, todo);
  return c.json(todo);
});

todos.delete("/:id", (c) => {
  if (!store.has(c.req.param("id"))) {
    throw new HTTPException(404, { message: "Todo not found" });
  }
  store.delete(c.req.param("id"));
  return c.body(null, 204);
});

export { todos };
