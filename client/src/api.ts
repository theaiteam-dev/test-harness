import type { Todo } from './types'

async function request<T>(url: string, options: RequestInit): Promise<T> {
  const response = await fetch(url, options)
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  return response.json() as Promise<T>
}

export async function fetchTodos(): Promise<Todo[]> {
  return request<Todo[]>('/api/todos', { method: 'GET' })
}

export async function createTodo(title: string): Promise<Todo> {
  return request<Todo>('/api/todos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  })
}

export async function updateTodo(id: string, fields: Partial<Pick<Todo, 'title' | 'completed'>>): Promise<Todo> {
  return request<Todo>(`/api/todos/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(fields),
  })
}

export async function deleteTodo(id: string): Promise<void> {
  const response = await fetch(`/api/todos/${id}`, { method: 'DELETE' })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
}
