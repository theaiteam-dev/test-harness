import { useEffect, useState } from 'react'
import { fetchTodos, createTodo, updateTodo, deleteTodo } from './api/todos'
import type { Todo } from './api/todos'
import { CreateTodoForm } from './components/CreateTodoForm'
import { TodoItem } from './components/TodoItem'
import { EmptyState, ErrorBanner } from './components/Feedback'

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => {
    fetchTodos()
      .then(setTodos)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to load todos')
      })
      .finally(() => setLoading(false))
  }, [])

  async function handleCreate(title: string) {
    try {
      const todo = await createTodo(title)
      setTodos((prev) => [...prev, todo])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create todo')
    }
  }

  async function handleToggle(id: string) {
    const todo = todos.find((t) => t.id === id)
    if (!todo) return
    const previousCompleted = todo.completed
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !previousCompleted } : t)))
    try {
      const updated = await updateTodo(id, { completed: !previousCompleted })
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)))
    } catch (err) {
      setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed: previousCompleted } : t)))
      setError(err instanceof Error ? err.message : 'Failed to update todo')
    }
  }

  async function handleEdit(id: string, title: string) {
    const previous = todos.find((t) => t.id === id)
    if (!previous) return
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, title } : t)))
    try {
      const updated = await updateTodo(id, { title })
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)))
    } catch (err) {
      setTodos((prev) => prev.map((t) => (t.id === id ? previous : t)))
      setError(err instanceof Error ? err.message : 'Failed to update todo')
    }
  }

  async function handleDelete(id: string) {
    const previousTodos = todos
    setTodos((prev) => prev.filter((t) => t.id !== id))
    try {
      await deleteTodo(id)
    } catch (err) {
      setTodos(previousTodos)
      setError(err instanceof Error ? err.message : 'Failed to delete todo')
    }
  }

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">React Todo Client</h1>

        {error && (
          <ErrorBanner message={error} onDismiss={() => setError('')} />
        )}

        <div className="mb-6" aria-hidden={isEditing}>
          <CreateTodoForm onSubmit={handleCreate} />
        </div>

        {loading ? (
          <p className="text-center">Loading...</p>
        ) : todos.length === 0 ? (
          <EmptyState />
        ) : (
          <ul className="flex flex-col gap-2">
            {todos.map((todo) => (
              <li key={todo.id}>
                <TodoItem
                  todo={todo}
                  onToggle={handleToggle}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onEditStart={() => setIsEditing(true)}
                  onEditEnd={() => setIsEditing(false)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
