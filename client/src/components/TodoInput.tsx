import { useState } from 'react'

interface TodoInputProps {
  onSubmit: (title: string) => Promise<void>
}

const ERROR_ID = 'todo-input-error'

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
    await onSubmit(trimmed)
    setTitle('')
    setError(null)
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="todo-title">Todo title</label>
      <input
        id="todo-title"
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        aria-describedby={error ? ERROR_ID : undefined}
      />
      {error && (
        <span id={ERROR_ID} role="alert">
          {error}
        </span>
      )}
      <button type="submit">Add</button>
    </form>
  )
}
