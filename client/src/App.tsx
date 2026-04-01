import { useState, useEffect } from 'react';
import type { Todo } from './types/todo';
import { fetchTodos, createTodo, updateTodo, deleteTodo } from './api/todoApi';
import TodoItem from './components/TodoItem';
import TodoInput from './components/TodoInput';
import ErrorBanner from './components/ErrorBanner';

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isTogglingId, setIsTogglingId] = useState<string | null>(null);
  const [isEditingId, setIsEditingId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchTodos(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setTodos(data);
          setLoading(false);
        }
      })
      .catch((err: Error) => {
        if (!controller.signal.aborted) {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  async function handleCreate(title: string): Promise<void> {
    try {
      const newTodo = await createTodo(title);
      setTodos((prev) => [...prev, newTodo]);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function handleToggle(id: string): void {
    const original = todos.find((t) => t.id === id)!;
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
    setIsTogglingId(id);
    updateTodo(id, { completed: !original.completed })
      .then(() => setIsTogglingId(null))
      .catch((err: Error) => {
        setTodos((prev) => prev.map((t) => (t.id === id ? original : t)));
        setError(err.message);
        setIsTogglingId(null);
      });
  }

  function handleEdit(id: string, title: string): void {
    const original = todos.find((t) => t.id === id)!;
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, title } : t))
    );
    setIsEditingId(id);
    updateTodo(id, { title })
      .then(() => setIsEditingId(null))
      .catch((err: Error) => {
        setTodos((prev) => prev.map((t) => (t.id === id ? original : t)));
        setError(err.message);
        setIsEditingId(null);
      });
  }

  function handleDelete(id: string): void {
    const originalIndex = todos.findIndex((t) => t.id === id);
    const original = todos[originalIndex];
    setTodos((prev) => prev.filter((t) => t.id !== id));
    deleteTodo(id).catch((err: Error) => {
      setTodos((prev) => {
        const next = [...prev];
        next.splice(Math.min(originalIndex, next.length), 0, original);
        return next;
      });
      setError(err.message);
    });
  }

  return (
    <div className="min-h-screen bg-white text-black max-w-lg mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Todo App</h1>
      <ErrorBanner message={error} onDismiss={() => setError(null)} />
      <TodoInput onSubmit={handleCreate} />
      {loading ? (
        <div role="status" className="mt-4 text-gray-500">Loading…</div>
      ) : todos.length === 0 ? (
        <p className="mt-4 text-gray-500">No todos yet</p>
      ) : (
        <ul className="mt-4">
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={handleToggle}
              onEdit={handleEdit}
              onDelete={handleDelete}
              disabled={isTogglingId === todo.id || isEditingId === todo.id}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
