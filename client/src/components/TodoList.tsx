import { TodoItem } from "./TodoItem";
import type { TodoListProps } from "./TodoList.types";

export function TodoList({ todos, error, onToggle, onEdit, onDelete }: TodoListProps) {
  return (
    <div>
      {error && (
        <div role="alert">{error}</div>
      )}

      {todos.length === 0 ? (
        <p>No todos yet...</p>
      ) : (
        <ul>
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
