import { useState } from 'react';

interface TodoInputProps {
  onSubmit: (title: string) => Promise<void>;
}

const ERROR_ID = 'todo-input-error';

export default function TodoInput({ onSubmit }: TodoInputProps) {
  const [title, setTitle] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setValidationError('Title cannot be empty');
      return;
    }
    setValidationError(null);
    setIsSubmitting(true);
    try {
      await onSubmit(trimmed);
      setTitle('');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="todo-title">Todo title</label>
      <input
        id="todo-title"
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        aria-describedby={validationError ? ERROR_ID : undefined}
        className="border border-black px-2 py-1"
      />
      {validationError && (
        <span id={ERROR_ID} role="alert" className="text-black text-sm">
          {validationError}
        </span>
      )}
      <button type="submit" disabled={isSubmitting} className="bg-black text-white px-4 py-1">
        Add todo
      </button>
    </form>
  );
}
