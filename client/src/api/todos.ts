export interface Todo {
  id: string
  title: string
  completed: boolean
  createdAt: string
}

type TodoPatch = Partial<Pick<Todo, 'title' | 'completed'>>

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })

  if (!response.ok) {
    const body = await response.json().catch(() => null) as { message?: string } | null
    const message = body?.message ?? `Request failed with status ${response.status}`
    throw new Error(message)
  }

  return response.json() as Promise<T>
}

export async function fetchTodos(): Promise<Todo[]> {
  return request<Todo[]>('/api/todos')
}

export async function createTodo(title: string): Promise<Todo> {
  return request<Todo>('/api/todos', {
    method: 'POST',
    body: JSON.stringify({ title }),
  })
}

export async function updateTodo(id: string, patch: TodoPatch): Promise<Todo> {
  return request<Todo>(`/api/todos/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  })
}

export async function deleteTodo(id: string): Promise<void> {
  await fetch(`/api/todos/${id}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
  }).then(async (response) => {
    if (!response.ok) {
      const body = await response.json().catch(() => null) as { message?: string } | null
      const message = body?.message ?? `Request failed with status ${response.status}`
      throw new Error(message)
    }
  })
}
