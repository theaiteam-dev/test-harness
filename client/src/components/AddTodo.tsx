import { useState } from "react";
import type { AddTodoProps } from "./AddTodo.types";

export function AddTodo({ onAdd, loading = false }: AddTodoProps) {
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Title is required");
      return;
    }
    setError(null);
    try {
      await onAdd(trimmed);
      setTitle("");
    } catch {
      // Keep the input text so the user can retry
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        aria-label="New todo title"
        placeholder="What needs to be done?"
        className="flex-1 border border-black px-3 py-2 outline-none focus:ring-1 focus:ring-black placeholder-gray-400"
      />
      <button
        type="submit"
        disabled={loading}
        className="px-4 py-2 bg-black text-white hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Add
      </button>
      {error && <p role="alert" className="text-sm text-gray-600 mt-1">{error}</p>}
    </form>
  );
}
