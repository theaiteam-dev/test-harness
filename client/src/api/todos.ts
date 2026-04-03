export interface Todo {
  id: string
  title: string
  completed: boolean
  createdAt: string
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    try {
      const body = await response.json() as { message: string }
      throw new Error(body.message)
    } catch (e) {
      if (e instanceof Error && !(e instanceof SyntaxError)) throw e
      throw new Error(response.statusText || `Server error: ${response.status}`)
    }
  }
  return response.json() as Promise<T>
}

export async function fetchTodos(): Promise<Todo[]> {
  const response = await fetch('/api/todos', { method: 'GET' })
  return handleResponse<Todo[]>(response)
}

export async function createTodo(title: string): Promise<Todo> {
  const response = await fetch('/api/todos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  })
  return handleResponse<Todo>(response)
}

export async function toggleTodo(id: string, completed: boolean): Promise<Todo> {
  const response = await fetch(`/api/todos/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ completed }),
  })
  return handleResponse<Todo>(response)
}

export async function updateTodoTitle(id: string, title: string): Promise<Todo> {
  const response = await fetch(`/api/todos/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  })
  return handleResponse<Todo>(response)
}

export async function deleteTodo(id: string): Promise<void> {
  const response = await fetch(`/api/todos/${id}`, { method: 'DELETE' })
  if (!response.ok) {
    try {
      const body = await response.json() as { message: string }
      throw new Error(body.message)
    } catch (e) {
      if (e instanceof Error && !(e instanceof SyntaxError)) throw e
      throw new Error(response.statusText || `Server error: ${response.status}`)
    }
  }
}
