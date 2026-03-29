import { useState } from 'react'

interface Props {
  onSubmit: (title: string) => Promise<void>
}

export function CreateTodoForm({ onSubmit }: Props) {
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const trimmed = title.trim()
    if (!trimmed) {
      setError('Title is required')
      return
    }

    setTitle('')
    setError('')
    try {
      await onSubmit(trimmed)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setTitle(e.target.value)
    if (error) setError('')
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <input
          type="text"
          value={title}
          onChange={handleChange}
          placeholder="New todo..."
          className="flex-1 border border-black px-2 py-1"
        />
        <button
          type="submit"
          className="px-4 py-1 bg-black text-white"
        >
          Add
        </button>
      </div>
      {error && <p className="text-sm text-black">{error}</p>}
    </form>
  )
}
