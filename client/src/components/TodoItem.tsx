import { useState } from 'react'
import type { Todo } from '../types'

interface TodoItemProps {
  todo: Todo
  onToggle: (id: string) => Promise<void>
  onEdit: (id: string, title: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

export function TodoItem({ todo, onToggle, onEdit, onDelete }: TodoItemProps) {
  const [editing, setEditing] = useState(false)
  const [editValue, setEditValue] = useState(todo.title)
  const [editError, setEditError] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)

  function enterEditMode() {
    setEditValue(todo.title)
    setEditError(null)
    setEditing(true)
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
      setEditing(false)
      setEditError(null)
    }
  }

  function saveEdit() {
    const trimmed = editValue.trim()
    if (!trimmed) {
      setEditError('Title is required')
      return
    }
    onEdit(todo.id, trimmed)
    setEditing(false)
    setEditError(null)
  }

  return (
    <li>
      <input
        type="checkbox"
        checked={todo.completed}
        aria-label={todo.title}
        onChange={() => onToggle(todo.id)}
      />

      {editing ? (
        <>
          <input
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onKeyDown={handleEditKeyDown}
            autoFocus
          />
          {editError && <span role="alert">{editError}</span>}
        </>
      ) : (
        <span
          tabIndex={0}
          className={todo.completed ? 'line-through' : ''}
          data-completed={todo.completed ? 'true' : undefined}
          onDoubleClick={enterEditMode}
          onKeyDown={handleTitleKeyDown}
        >
          {todo.title}
        </span>
      )}

      {confirming ? (
        <>
          <button type="button" onClick={() => onDelete(todo.id)}>Confirm</button>
          <button type="button" onClick={() => setConfirming(false)}>Cancel</button>
        </>
      ) : (
        <button type="button" onClick={() => setConfirming(true)}>Delete</button>
      )}
    </li>
  )
}
