import { useState } from 'react';
import { createTodo, type Todo } from '../api/todos';

type Props = {
  onSuccess?: (todo: Todo) => void;
  hidden?: boolean;
};

export default function CreateTodoForm({ onSuccess, hidden }: Props) {
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (title.trim() === '') {
      setError('Title cannot be empty.');
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const created = await createTodo(title.trim());
      setTitle('');
      onSuccess?.(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create todo.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <label htmlFor="new-todo" className="font-medium text-black">
        New todo
      </label>
      <div className="flex gap-2">
        {!hidden && (
          <input
            id="new-todo"
            type="text"
            value={title}
            onChange={(e) => setTitle((e.target as HTMLInputElement).value)}
            className="flex-1 border border-black px-3 py-2 text-black bg-white"
            placeholder="What needs to be done?"
          />
        )}
        <button
          type="submit"
          disabled={submitting}
          className="px-4 py-2 bg-black text-white disabled:opacity-50"
        >
          Add
        </button>
      </div>
      {error !== null && (
        <p role="alert" className="text-black text-sm">
          {error}
        </p>
      )}
    </form>
  );
}
