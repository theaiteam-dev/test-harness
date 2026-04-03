import { useState, useRef, useEffect } from 'react'
import type { Todo } from '../api/todos'

interface TodoItemProps {
  todo: Todo
  onToggle: (id: string, completed: boolean) => void
  onEdit: (id: string, title: string) => void
  onDelete: (id: string) => void
}

export function TodoItem({ todo, onToggle, onEdit, onDelete }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(todo.title)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus()
    }
  }, [isEditing])

  function enterEditMode() {
    setEditTitle(todo.title)
    setIsEditing(true)
  }

  function saveEdit() {
    const trimmed = editTitle.trim()
    if (trimmed) {
      onEdit(todo.id, trimmed)
    }
    setIsEditing(false)
  }

  function cancelEdit() {
    setEditTitle(todo.title)
    setIsEditing(false)
  }

  function handleTitleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' || e.key === 'F2') {
      enterEditMode()
    }
  }

  function handleEditKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') {
      saveEdit()
    } else if (e.key === 'Escape') {
      cancelEdit()
    }
  }

  return (
    <li className="flex items-center gap-3 border-b border-gray-200 py-3">
      <input
        type="checkbox"
        aria-label={todo.title}
        checked={todo.completed}
        onChange={() => onToggle(todo.id, !todo.completed)}
        className="h-4 w-4 cursor-pointer"
      />

      {isEditing ? (
        <input
          ref={inputRef}
          type="text"
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          onKeyDown={handleEditKeyDown}
          className="flex-1 border-b border-black focus:outline-none"
        />
      ) : (
        <span
          data-completed={todo.completed ? 'true' : undefined}
          className={`flex-1 cursor-pointer ${todo.completed ? 'line-through text-gray-400' : 'text-black'}`}
          tabIndex={0}
          onDoubleClick={enterEditMode}
          onKeyDown={handleTitleKeyDown}
        >
          {todo.title}
        </span>
      )}

      {isConfirmingDelete ? (
        <div className="flex gap-2">
          <button
            aria-label="confirm"
            onClick={() => onDelete(todo.id)}
            className="text-sm font-semibold text-black underline"
          >
            Confirm
          </button>
          <button
            aria-label="cancel"
            onClick={() => setIsConfirmingDelete(false)}
            className="text-sm text-gray-500 underline"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          aria-label="delete"
          onClick={() => setIsConfirmingDelete(true)}
          className="text-sm text-gray-400 hover:text-black"
        >
          Delete
        </button>
      )}
    </li>
  )
}
