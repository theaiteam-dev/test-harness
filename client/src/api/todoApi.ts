import type { Todo } from '../types/todo';

const BASE = '/api/todos';
const JSON_HEADERS = { 'Content-Type': 'application/json' };

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = await response.json();
    throw new Error(body.message);
  }
  return response.json() as Promise<T>;
}

function wrapNetworkError(err: unknown): never {
  if (err instanceof TypeError) {
    throw new Error('Network connection failed — the server may be unreachable');
  }
  throw err;
}

export async function fetchTodos(signal?: AbortSignal): Promise<Todo[]> {
  try {
    const res = signal ? await fetch(BASE, { signal }) : await fetch(BASE);
    return handleResponse<Todo[]>(res);
  } catch (err) {
    wrapNetworkError(err);
  }
}

export async function createTodo(title: string): Promise<Todo> {
  try {
    const res = await fetch(BASE, {
      method: 'POST',
      headers: JSON_HEADERS,
      body: JSON.stringify({ title }),
    });
    return handleResponse<Todo>(res);
  } catch (err) {
    wrapNetworkError(err);
  }
}

export async function updateTodo(id: string, updates: Partial<Pick<Todo, 'title' | 'completed'>>): Promise<Todo> {
  try {
    const res = await fetch(`${BASE}/${id}`, {
      method: 'PATCH',
      headers: JSON_HEADERS,
      body: JSON.stringify(updates),
    });
    return handleResponse<Todo>(res);
  } catch (err) {
    wrapNetworkError(err);
  }
}

export async function deleteTodo(id: string): Promise<void> {
  try {
    const res = await fetch(`${BASE}/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const body = await res.json();
      throw new Error(body.message);
    }
  } catch (err) {
    wrapNetworkError(err);
  }
}
