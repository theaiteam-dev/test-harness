import { useEffect, useState } from 'react'
import type { Todo } from './types'

export function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [newTitle, setNewTitle] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchTodos()
  }, [])

  async function fetchTodos() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/todos')
      if (!res.ok) throw new Error(`Failed to fetch todos: ${res.status}`)
      const data = await res.json() as Todo[]
      setTodos(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  async function addTodo(e: React.FormEvent) {
    e.preventDefault()
    const title = newTitle.trim()
    if (!title) return
    setError(null)
    try {
      const res = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      })
      if (!res.ok) throw new Error(`Failed to add todo: ${res.status}`)
      const todo = await res.json() as Todo
      setTodos((prev) => [...prev, todo])
      setNewTitle('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    }
  }

  async function toggleTodo(id: string, completed: boolean) {
    setError(null)
    try {
      const res = await fetch(`/api/todos/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !completed }),
      })
      if (!res.ok) throw new Error(`Failed to update todo: ${res.status}`)
      const updated = await res.json() as Todo
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    }
  }

  async function deleteTodo(id: string) {
    setError(null)
    try {
      const res = await fetch(`/api/todos/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(`Failed to delete todo: ${res.status}`)
      setTodos((prev) => prev.filter((t) => t.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    }
  }

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-xl mx-auto py-12 px-4">
        <h1 className="text-3xl font-bold mb-8 border-b-2 border-black pb-4">
          Todo List
        </h1>

        <form onSubmit={addTodo} className="flex gap-2 mb-6">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Add a new todo..."
            className="flex-1 border-2 border-black px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black"
          />
          <button
            type="submit"
            className="bg-black text-white px-4 py-2 font-semibold hover:bg-white hover:text-black border-2 border-black transition-colors"
          >
            Add
          </button>
        </form>

        {error && (
          <div className="border-2 border-black bg-black text-white px-3 py-2 mb-4 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-center text-black/50">Loading...</p>
        ) : todos.length === 0 ? (
          <p className="text-center text-black/50">No todos yet.</p>
        ) : (
          <ul className="space-y-2">
            {todos.map((todo) => (
              <li
                key={todo.id}
                className="flex items-center gap-3 border-2 border-black px-3 py-2"
              >
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => toggleTodo(todo.id, todo.completed)}
                  className="w-4 h-4 accent-black"
                />
                <span className={`flex-1 ${todo.completed ? 'line-through text-black/40' : ''}`}>
                  {todo.title}
                </span>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="text-black/40 hover:text-black text-sm font-bold"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
