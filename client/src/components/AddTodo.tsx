import { useState } from "react";
import type { AddTodoProps } from "./AddTodo.types";

export function AddTodo({ onAdd, loading = false }: AddTodoProps) {
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Title is required");
      return;
    }
    setError(null);
    onAdd(trimmed);
    setTitle("");
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        aria-label="New todo title"
      />
      <button type="submit" disabled={loading}>
        Add
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
