export type Todo = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
};

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const text = await response.text().catch(() => 'Request failed');
    throw new Error(text || 'Request failed');
  }
  return response.json() as Promise<T>;
}

export async function fetchTodos(): Promise<Todo[]> {
  const response = await fetch('/api/todos');
  return handleResponse<Todo[]>(response);
}

export async function createTodo(title: string): Promise<Todo> {
  const response = await fetch('/api/todos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  });
  return handleResponse<Todo>(response);
}

export async function toggleTodo(id: string, completed: boolean): Promise<Todo> {
  const response = await fetch(`/api/todos/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ completed }),
  });
  return handleResponse<Todo>(response);
}

export async function updateTodoTitle(id: string, title: string): Promise<Todo> {
  const response = await fetch(`/api/todos/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  });
  return handleResponse<Todo>(response);
}

export async function deleteTodo(id: string): Promise<void> {
  const response = await fetch(`/api/todos/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    const text = await response.text().catch(() => 'Request failed');
    throw new Error(text || 'Request failed');
  }
}
