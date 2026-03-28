import type { Todo } from "./types";

async function parseErrorResponse(response: Response): Promise<string> {
  try {
    const body = await response.json() as { message?: string };
    return body.message ?? `HTTP ${response.status}`;
  } catch {
    return `HTTP ${response.status}`;
  }
}

export async function fetchTodos(signal?: AbortSignal): Promise<Todo[]> {
  const response = await fetch("/api/todos", { signal });
  if (!response.ok) {
    const message = await parseErrorResponse(response);
    throw new Error(message);
  }
  return response.json() as Promise<Todo[]>;
}

export async function createTodo(title: string): Promise<Todo> {
  const response = await fetch("/api/todos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  if (!response.ok) {
    const message = await parseErrorResponse(response);
    throw new Error(message);
  }
  return response.json() as Promise<Todo>;
}

export async function updateTodo(
  id: string,
  changes: Partial<Pick<Todo, "title" | "completed">>
): Promise<Todo> {
  const response = await fetch(`/api/todos/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(changes),
  });
  if (!response.ok) {
    const message = await parseErrorResponse(response);
    throw new Error(message);
  }
  return response.json() as Promise<Todo>;
}

export async function deleteTodo(id: string): Promise<void> {
  const response = await fetch(`/api/todos/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    const message = await parseErrorResponse(response);
    throw new Error(message);
  }
}
