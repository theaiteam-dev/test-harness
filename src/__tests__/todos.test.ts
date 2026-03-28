import { describe, it, expect, beforeEach } from "vitest";
import { app } from "../index";
import type { Todo } from "../routes/todos";
import { resetStore } from "../routes/todos";

function req(path: string, init?: RequestInit) {
  return app.request(path, init);
}

function json(body: unknown): RequestInit {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

describe("GET /", () => {
  it("returns app info", async () => {
    const res = await req("/");
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ name: "test-harness" });
  });
});

describe("Todos API", () => {
  beforeEach(() => resetStore());

  it("creates and retrieves a todo", async () => {
    const create = await req("/api/todos", json({ title: "Buy milk" }));
    expect(create.status).toBe(201);
    const todo = await create.json() as Todo;
    expect(todo).toMatchObject({ title: "Buy milk", completed: false });

    const get = await req(`/api/todos/${todo.id}`);
    expect(get.status).toBe(200);
    expect(await get.json()).toMatchObject({ id: todo.id, title: "Buy milk" });
  });

  it("lists all todos", async () => {
    await req("/api/todos", json({ title: "One" }));
    await req("/api/todos", json({ title: "Two" }));
    const res = await req("/api/todos");
    const list = await res.json();
    expect(list).toHaveLength(2);
  });

  it("returns 400 for missing title", async () => {
    const res = await req("/api/todos", json({}));
    expect(res.status).toBe(400);
  });

  it("returns 404 for unknown id", async () => {
    const res = await req("/api/todos/999");
    expect(res.status).toBe(404);
  });

  it("updates a todo", async () => {
    const create = await req("/api/todos", json({ title: "Original" }));
    const { id } = await create.json() as Todo;

    const patch = await req(`/api/todos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: true }),
    });
    expect(patch.status).toBe(200);
    expect(await patch.json()).toMatchObject({ id, completed: true });
  });

  it("deletes a todo", async () => {
    const create = await req("/api/todos", json({ title: "Delete me" }));
    const { id } = await create.json() as Todo;

    const del = await req(`/api/todos/${id}`, { method: "DELETE" });
    expect(del.status).toBe(204);

    const get = await req(`/api/todos/${id}`);
    expect(get.status).toBe(404);
  });
});
