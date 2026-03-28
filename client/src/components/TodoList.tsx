import { TodoItem } from "./TodoItem";
import type { TodoListProps } from "./TodoList.types";

export function TodoList({ todos, error, onToggle, onEdit, onDelete }: TodoListProps) {
  return (
    <div>
      {error && (
        <div role="alert" className="border border-black bg-gray-50 px-4 py-3 mb-4 text-sm">{error}</div>
      )}

      {todos.length === 0 ? (
        <p className="text-center py-8 text-gray-500">No todos yet...</p>
      ) : (
        <ul className="divide-y divide-gray-200">
          {todos.map((todo) => (
            <li key={todo.id}>
              <TodoItem
                todo={todo}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
