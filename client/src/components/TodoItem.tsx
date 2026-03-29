import { useState } from 'react'
import type { Todo } from '../api/todos'

interface Props {
  todo: Todo
  onToggle: (id: string) => void
  onEdit: (id: string, title: string) => void
  onDelete: (id: string) => void
  onEditStart?: () => void
  onEditEnd?: () => void
}

export function TodoItem({ todo, onToggle, onEdit, onDelete, onEditStart, onEditEnd }: Props) {
  const [editing, setEditing] = useState(false)
  const [editValue, setEditValue] = useState(todo.title)
  const [editError, setEditError] = useState('')
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  function startEdit() {
    setEditValue(todo.title)
    setEditError('')
    setEditing(true)
    onEditStart?.()
  }

  function handleEditKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      const trimmed = editValue.trim()
      if (!trimmed) {
        setEditError('Title cannot be empty')
        return
      }
      onEdit(todo.id, trimmed)
      setEditing(false)
      setEditError('')
      onEditEnd?.()
    } else if (e.key === 'Escape') {
      setEditing(false)
      setEditError('')
      onEditEnd?.()
    }
  }

  return (
    <div className="flex items-center gap-2 p-2 border border-black">
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        className="cursor-pointer"
      />

      {editing ? (
        <div className="flex-1">
          <input
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onKeyDown={handleEditKeyDown}
            className="border border-black px-1 w-full"
            autoFocus
          />
          {editError && <p className="text-sm text-black">{editError}</p>}
        </div>
      ) : (
        <span
          className="flex-1 cursor-pointer"
          onDoubleClick={startEdit}
        >
          {todo.title}
        </span>
      )}

      {confirmingDelete ? (
        <div className="flex gap-1">
          <button
            onClick={() => { setConfirmingDelete(false); onDelete(todo.id) }}
            className="px-2 py-1 bg-black text-white text-sm"
          >
            Confirm
          </button>
          <button
            onClick={() => setConfirmingDelete(false)}
            className="px-2 py-1 border border-black text-sm"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          onClick={() => setConfirmingDelete(true)}
          className="px-2 py-1 border border-black text-sm"
        >
          Delete
        </button>
      )}
    </div>
  )
}
