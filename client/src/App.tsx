import { useTodos } from "./hooks/useTodos";
import { AddTodo } from "./components/AddTodo";
import { TodoList } from "./components/TodoList";

function App() {
  const { todos, loading, error, addTodo, toggleTodo, editTodo, deleteTodo } = useTodos();

  return (
    <div className="min-h-screen bg-white text-black">
      <main className="container mx-auto max-w-2xl p-8">
        <h1 className="text-2xl font-bold mb-6">Todos</h1>

        <AddTodo onAdd={addTodo} loading={loading} />

        {loading ? (
          <div role="status" className="mt-4">Loading...</div>
        ) : (
          <TodoList
            todos={todos}
            error={error}
            onToggle={toggleTodo}
            onEdit={editTodo}
            onDelete={deleteTodo}
          />
        )}
      </main>
    </div>
  );
}

export default App;
