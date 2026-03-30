import { type Todo } from '../api/todos';
import TodoItem from './TodoItem';

type Props = {
  todos: Todo[];
  loading: boolean;
  error: string | null;
  onUpdate: () => void;
  onDelete: (id: string) => void;
  onEditStart?: () => void;
  onEditEnd?: () => void;
};

export default function TodoList({ todos, loading, error, onUpdate, onDelete, onEditStart, onEditEnd }: Props) {
  if (loading) {
    return <p role="status">Loading…</p>;
  }

  return (
    <div>
      {error !== null && (
        <p role="alert" className="text-black text-sm mb-2">
          {error}
        </p>
      )}
      {todos.length === 0 ? (
        <p>No todos yet.</p>
      ) : (
        <ul>
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onEditStart={onEditStart}
              onEditEnd={onEditEnd}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
