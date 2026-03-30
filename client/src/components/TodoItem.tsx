import { useState } from 'react';
import { type Todo, toggleTodo, updateTodoTitle, deleteTodo } from '../api/todos';

type Props = {
  todo: Todo;
  onUpdate: () => void;
  onDelete: (id: string) => void;
  onEditStart?: () => void;
  onEditEnd?: () => void;
};

export default function TodoItem({ todo, onUpdate, onDelete, onEditStart, onEditEnd }: Props) {
  const [localCompleted, setLocalCompleted] = useState(todo.completed);
  const [localTitle, setLocalTitle] = useState(todo.title);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleToggle() {
    const previous = localCompleted;
    const next = !localCompleted;
    setLocalCompleted(next);
    setError(null);
    try {
      await toggleTodo(todo.id, next);
      onUpdate();
    } catch (err) {
      setLocalCompleted(previous);
      setError(err instanceof Error ? err.message : 'Failed to toggle.');
    }
  }

  function enterEditMode() {
    setEditTitle(localTitle);
    setEditing(true);
    onEditStart?.();
  }

  function exitEditMode() {
    setEditing(false);
    onEditEnd?.();
  }

  async function handleEditKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') {
      setEditTitle(localTitle);
      exitEditMode();
      return;
    }
    if (e.key === 'Enter') {
      const trimmed = editTitle.trim();
      if (!trimmed) {
        setEditTitle(localTitle);
        exitEditMode();
        return;
      }
      setError(null);
      try {
        await updateTodoTitle(todo.id, trimmed);
        setLocalTitle(trimmed);
        exitEditMode();
        onUpdate();
      } catch (err) {
        setEditTitle(localTitle);
        exitEditMode();
        setError(err instanceof Error ? err.message : 'Failed to update title.');
      }
    }
  }

  async function handleConfirmDelete() {
    setError(null);
    try {
      await deleteTodo(todo.id);
      onDelete(todo.id);
    } catch (err) {
      setConfirming(false);
      setError(err instanceof Error ? err.message : 'Failed to delete.');
    }
  }

  return (
    <li className="flex items-start gap-2 py-2 border-b border-gray-200">
      <input
        type="checkbox"
        aria-label={localTitle}
        checked={localCompleted}
        onChange={handleToggle}
        className="mt-1"
      />
      <div className="flex-1">
        {editing ? (
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle((e.target as HTMLInputElement).value)}
            onKeyDown={handleEditKeyDown}
            autoFocus
            className="border border-black px-1 w-full"
          />
        ) : (
          <span
            onDoubleClick={enterEditMode}
            className={localCompleted ? 'line-through text-gray-500' : ''}
          >
            {localTitle}
          </span>
        )}
        {error !== null && (
          <p role="alert" className="text-sm text-black mt-1">
            {error}
          </p>
        )}
      </div>
      {confirming ? (
        <button
          onClick={handleConfirmDelete}
          className="text-sm px-2 py-1 bg-black text-white"
        >
          Confirm
        </button>
      ) : (
        <button
          aria-label={`Delete ${localTitle}`}
          onClick={() => setConfirming(true)}
          className="text-sm px-2 py-1 border border-black"
        >
          Delete
        </button>
      )}
    </li>
  );
}
