import { useState, useRef, useEffect } from 'react';
import type { Todo } from '../types/todo';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onEdit: (id: string, title: string) => void;
  onDelete: (id: string) => void;
  disabled?: boolean;
}

export default function TodoItem({ todo, onToggle, onEdit, onDelete, disabled = false }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(todo.title);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
    }
  }, [isEditing]);

  function activateEdit() {
    if (disabled) return;
    setEditValue(todo.title);
    setIsEditing(true);
  }

  function confirmEdit() {
    onEdit(todo.id, editValue);
    setIsEditing(false);
  }

  function cancelEdit() {
    setEditValue(todo.title);
    setIsEditing(false);
  }

  function handleTitleKeyDown(e: React.KeyboardEvent<HTMLSpanElement>) {
    if (e.key === 'Enter' || e.key === 'F2') {
      activateEdit();
    }
  }

  function handleInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      confirmEdit();
    } else if (e.key === 'Escape') {
      cancelEdit();
    }
  }

  return (
    <li className="flex items-center gap-2 p-2 border-b border-gray-200">
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        aria-label={todo.title}
        disabled={disabled}
        className="w-4 h-4 cursor-pointer"
      />

      {isEditing ? (
        <input
          ref={inputRef}
          type="text"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleInputKeyDown}
          onBlur={confirmEdit}
          className="flex-1 border border-gray-400 px-1 py-0.5 text-sm"
        />
      ) : (
        <span
          className={`flex-1 cursor-pointer ${todo.completed ? 'line-through text-gray-400' : ''}`}
          onDoubleClick={activateEdit}
          onKeyDown={handleTitleKeyDown}
          tabIndex={0}
        >
          {todo.title}
        </span>
      )}

      {isConfirmingDelete ? (
        <div className="flex gap-1">
          <button
            onClick={() => onDelete(todo.id)}
            className="px-2 py-0.5 text-xs bg-black text-white"
          >
            Confirm
          </button>
          <button
            onClick={() => setIsConfirmingDelete(false)}
            className="px-2 py-0.5 text-xs border border-black"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          onClick={() => setIsConfirmingDelete(true)}
          aria-label={`Delete todo: ${todo.title}`}
          className="px-2 py-0.5 text-xs border border-black"
        >
          Delete
        </button>
      )}
    </li>
  );
}
