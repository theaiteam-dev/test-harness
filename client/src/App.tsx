import { useEffect, useState } from 'react'
import { fetchTodos, createTodo, toggleTodo, updateTodoTitle, deleteTodo } from './api/todos'
import type { Todo } from './api/todos'
import { ErrorBanner } from './components/ErrorBanner'
import { EmptyState } from './components/EmptyState'
import { TodoInput } from './components/TodoInput'
import { TodoItem } from './components/TodoItem'

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTodos()
      .then(setTodos)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  async function handleCreate(title: string) {
    const todo = await createTodo(title).catch((err: Error) => {
      setError(err.message)
      throw err
    })
    setTodos((prev) => [...prev, todo])
  }

  async function handleToggle(id: string, completed: boolean) {
    const previous = todos.find((t) => t.id === id)
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed } : t)))
    try {
      const updated = await toggleTodo(id, completed)
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)))
    } catch (err) {
      if (previous) {
        setTodos((prev) => prev.map((t) => (t.id === id ? previous : t)))
      }
      setError((err as Error).message)
    }
  }

  async function handleEdit(id: string, title: string) {
    try {
      const updated = await updateTodoTitle(id, title)
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)))
    } catch (err) {
      setError((err as Error).message)
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteTodo(id)
      setTodos((prev) => prev.filter((t) => t.id !== id))
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-black">Todos</h1>
      <ErrorBanner error={error} onDismiss={() => setError(null)} />
      <TodoInput onSubmit={handleCreate} />
      {!loading && todos.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="mt-4">
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={handleToggle}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
