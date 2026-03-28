import { useState, useRef } from "react";
import type { TodoItemProps } from "./TodoItem.types";

export function TodoItem({ todo, onToggle, onEdit, onDelete, loading = false }: TodoItemProps) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(todo.title);
  const [confirming, setConfirming] = useState(false);
  const committed = useRef(false);

  function commitEdit(value: string) {
    const trimmed = value.trim();
    if (trimmed) {
      onEdit(todo.id, trimmed);
    } else {
      setEditValue(todo.title);
    }
    setEditing(false);
  }

  function handleEditKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      committed.current = true;
      commitEdit(editValue);
    } else if (e.key === "Escape") {
      committed.current = true;
      setEditValue(todo.title);
      setEditing(false);
    }
  }

  function startEditing() {
    setEditValue(todo.title);
    setEditing(true);
  }

  return (
    <div className={`flex items-center gap-2 py-2 border-b border-gray-200${loading ? " opacity-50" : ""}`}>
      <input
        type="checkbox"
        className="accent-black"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        disabled={loading}
      />

      {editing ? (
        <input
          type="text"
          className="flex-1 border border-black px-2 py-1 outline-none focus:ring-1 focus:ring-black"
          aria-label={`Edit ${todo.title}`}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleEditKeyDown}
          onBlur={() => {
            if (!committed.current) {
              commitEdit(editValue);
            }
            committed.current = false;
          }}
          autoFocus
        />
      ) : (
        <span
          className={`flex-1 cursor-pointer${todo.completed ? " line-through text-gray-500" : ""}`}
          onDoubleClick={startEditing}
          style={todo.completed ? { textDecoration: "line-through" } : undefined}
        >
          {todo.title}
        </span>
      )}

      {confirming ? (
        <>
          <span className="text-sm text-gray-600">Are you sure?</span>
          <button
            className="px-2 py-1 border border-black text-sm hover:bg-black hover:text-white transition-colors"
            onClick={() => onDelete(todo.id)}
          >
            Confirm
          </button>
          <button
            className="px-2 py-1 border border-black text-sm hover:bg-black hover:text-white transition-colors"
            onClick={() => setConfirming(false)}
          >
            Cancel
          </button>
        </>
      ) : (
        <button
          className="px-2 py-1 border border-black text-sm hover:bg-black hover:text-white transition-colors"
          onClick={() => setConfirming(true)}
          disabled={loading}
        >
          Delete
        </button>
      )}
    </div>
  );
}
