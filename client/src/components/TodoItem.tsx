import { useState, useRef } from "react";
import type { TodoItemProps } from "./TodoItem.types";

export function TodoItem({ todo, onToggle, onEdit, onDelete, loading = false }: TodoItemProps) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(todo.title);
  const [confirming, setConfirming] = useState(false);
  const savedByKeydown = useRef(false);

  function handleEditKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      savedByKeydown.current = true;
      onEdit(todo.id, editValue);
      setEditing(false);
    } else if (e.key === "Escape") {
      savedByKeydown.current = true;
      setEditValue(todo.title);
      setEditing(false);
    }
  }

  function startEditing() {
    setEditValue(todo.title);
    setEditing(true);
  }

  return (
    <div>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        disabled={loading}
      />

      {editing ? (
        <input
          type="text"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleEditKeyDown}
          onBlur={() => {
            if (!savedByKeydown.current) {
              onEdit(todo.id, editValue);
            }
            savedByKeydown.current = false;
            setEditing(false);
          }}
          autoFocus
        />
      ) : (
        <span
          onDoubleClick={startEditing}
          style={todo.completed ? { textDecoration: "line-through" } : undefined}
        >
          {todo.title}
        </span>
      )}

      {confirming ? (
        <>
          <span>Are you sure?</span>
          <button onClick={() => onDelete(todo.id)}>Confirm</button>
          <button onClick={() => setConfirming(false)}>Cancel</button>
        </>
      ) : (
        <button
          onClick={() => setConfirming(true)}
          disabled={loading}
        >
          Delete
        </button>
      )}
    </div>
  );
}
