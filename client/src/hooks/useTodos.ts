import { useState, useEffect, useCallback, useRef } from "react";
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
  const todosRef = useRef<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    todosRef.current = todos;
  }, [todos]);

  useEffect(() => {
    fetchTodos()
      .then((data) => {
        setTodos(data);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to load todos");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const addTodo = useCallback(async (title: string) => {
    try {
      const created = await createTodo(title);
      setTodos((prev) => [...prev, created]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to add todo");
    }
  }, []);

  const toggleTodo = useCallback(async (id: string) => {
    try {
      const current = todosRef.current.find((t) => t.id === id);
      const updated = await updateTodo(id, { completed: !current?.completed });
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update todo");
    }
  }, []);

  const editTodo = useCallback(async (id: string, newTitle: string) => {
    try {
      const updated = await updateTodo(id, { title: newTitle });
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to edit todo");
    }
  }, []);

  const deleteTodo = useCallback(async (id: string) => {
    try {
      await deleteTodoApi(id);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete todo");
    }
  }, []);

  return { todos, loading, error, addTodo, toggleTodo, editTodo, deleteTodo };
}
