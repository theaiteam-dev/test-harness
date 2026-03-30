import { useState, useEffect } from 'react';
import { fetchTodos, type Todo } from './api/todos';
import CreateTodoForm from './components/CreateTodoForm';
import TodoList from './components/TodoList';

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [anyEditing, setAnyEditing] = useState(false);

  async function initialLoad() {
    setLoading(true);
    setFetchError(null);
    try {
      const data = await fetchTodos();
      setTodos(data);
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : 'Failed to load todos.');
    } finally {
      setLoading(false);
    }
  }

  // Silent refresh — does not toggle loading, so TodoItem local state is preserved
  async function refreshTodos() {
    try {
      const data = await fetchTodos();
      setTodos(data);
    } catch {
      // Ignore background refresh errors; local state already reflects the change
    }
  }

  useEffect(() => {
    initialLoad();
  }, []);

  function handleCreate(todo: Todo) {
    setTodos((prev) => [...prev, todo]);
  }

  function handleDelete(id: string) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <div className="min-h-screen bg-white text-black">
      <header className="border-b border-gray-200 px-4 py-4">
        <h1 className="text-2xl font-bold">Todos</h1>
      </header>
      <main className="max-w-xl mx-auto px-4 py-6 flex flex-col gap-6">
        <CreateTodoForm onSuccess={handleCreate} hidden={anyEditing} />
        <TodoList
          todos={todos}
          loading={loading}
          error={fetchError}
          onUpdate={refreshTodos}
          onDelete={handleDelete}
          onEditStart={() => setAnyEditing(true)}
          onEditEnd={() => setAnyEditing(false)}
        />
      </main>
    </div>
  );
}
