import { useState, useEffect, useCallback } from "react";
import type { Todo } from "../api/types";
import {
  fetchTodos,
  createTodo,
  updateTodo,
  deleteTodo as deleteTodoApi,
} from "../api/todos";

interface UseTodosResult {
  todos: Todo[];
  loading: boolean;
  error: string | null;
  addTodo: (title: string) => Promise<void>;
  toggleTodo: (id: string) => Promise<void>;
  editTodo: (id: string, newTitle: string) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;
}

export function useTodos(): UseTodosResult {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchTodos(controller.signal)
      .then((data) => {
        setTodos(data);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Failed to load todos");
      })
      .finally(() => {
        setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, []);

  const addTodo = useCallback(async (title: string) => {
    setError(null);
    try {
      const created = await createTodo(title);
      setTodos((prev) => [...prev, created]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to add todo");
    }
  }, []);

  const toggleTodo = useCallback(async (id: string) => {
    setError(null);
    try {
      // Read current state from the closure (#9 - no ref needed)
      const current = todos.find((t) => t.id === id);

      // Guard: if todo was not found, bail out (#1)
      if (!current) {
        setError(`Todo with id ${id} not found`);
        return;
      }

      const updated = await updateTodo(id, { completed: !current.completed });
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update todo");
    }
  }, [todos]);

  const editTodo = useCallback(async (id: string, newTitle: string) => {
    setError(null);
    try {
      const updated = await updateTodo(id, { title: newTitle });
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to edit todo");
    }
  }, []);

  const deleteTodo = useCallback(async (id: string) => {
    setError(null);
    try {
      await deleteTodoApi(id);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete todo");
    }
  }, []);

  return { todos, loading, error, addTodo, toggleTodo, editTodo, deleteTodo };
}
