import { useState } from 'react'

interface TodoInputProps {
  onSubmit: (title: string) => void | Promise<void>
}

export function TodoInput({ onSubmit }: TodoInputProps) {
  const [title, setTitle] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) {
      setError('Title is required')
      return
    }
    try {
      await onSubmit(trimmed)
      setTitle('')
      setError(null)
    } catch {
      // Parent handles the error; do not clear the input
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <label htmlFor="todo-title" className="sr-only">
          Todo title
        </label>
        <input
          id="todo-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a todo..."
          className="flex-1 border border-black px-3 py-2 text-black focus:outline-none"
        />
        <button
          type="submit"
          className="border border-black bg-black px-4 py-2 text-white"
        >
          Add
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-black">
          {error}
        </p>
      )}
    </form>
  )
}
